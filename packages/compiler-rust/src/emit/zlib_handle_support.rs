// Node's internal zlib binding (ssh2: `createInflate()._handle.constructor`)
// over the runtime's streaming deflate/inflate handle, plus `zlib.constants`
// and `createInflate`/`createDeflate` objects whose `_handle` is an
// initialized handle. Their stream methods (write/pipe/on...) are not ported
// and throw JSR1031.
struct NativeZlibState {
    handle: runtime::JsZlibHandle,
    props: runtime::Gc<NativeRecordData>,
    write_state: NativeValue,
}

impl runtime::Trace for NativeZlibState {
    fn trace(&self, tracer: &mut runtime::Tracer<'_>) {
        tracer.edge(&self.handle);
        tracer.edge(&self.props);
        self.write_state.trace_native(tracer);
    }
}

impl runtime::ClearEdges for NativeZlibState {
    fn clear_edges(&mut self) {
        self.write_state = NativeValue::Undefined;
    }
}

#[derive(Clone)]
enum NativeZlib {
    HandleClass,
    Handle(runtime::Gc<NativeZlibState>),
    Method(runtime::Gc<NativeZlibState>, u8),
    StreamRefused(u8),
}

impl NativeTrace for NativeZlib {
    fn trace_native(&self, tracer: &mut runtime::Tracer<'_>) {
        match self {
            NativeZlib::Handle(state) | NativeZlib::Method(state, _) => tracer.edge(state),
            NativeZlib::HandleClass | NativeZlib::StreamRefused(_) => {}
        }
    }
}

const NATIVE_ZLIB_HANDLE_METHODS: [&str; 7] = ["write", "writeSync", "close", "init", "params", "reset", "jsref"];
const NATIVE_ZLIB_STREAM_METHODS: [&str; 10] =
    ["write", "end", "pipe", "on", "once", "flush", "params", "close", "destroy", "removeListener"];

thread_local! {
    static NATIVE_ZLIB_CONSTANTS_OBJECT: std::cell::RefCell<Option<NativeValue>> = const { std::cell::RefCell::new(None) };
}

fn native_zlib_constants() -> NativeValue {
    NATIVE_ZLIB_CONSTANTS_OBJECT.with(|slot| {
        slot.borrow_mut()
            .get_or_insert_with(|| {
                NativeValue::Object(runtime::Gc::new(NativeMap {
                    null_prototype: false,
                    symbol_properties: None,
                    entries: NATIVE_ZLIB_CONSTANTS
                        .iter()
                        .map(|(name, value)| (runtime::string(name), NativeValue::Number(*value)))
                        .collect(),
                    hash_index: NativeHashIndex::default(),
                }))
            })
            .clone()
    })
}

fn native_zlib_is_function(zlib: &NativeZlib) -> bool {
    !matches!(zlib, NativeZlib::Handle(_))
}

fn native_zlib_same(left: &NativeZlib, right: &NativeZlib) -> bool {
    match (left, right) {
        (NativeZlib::HandleClass, NativeZlib::HandleClass) => true,
        (NativeZlib::Handle(a), NativeZlib::Handle(b)) => a.ptr_eq(b),
        (NativeZlib::Method(a, i), NativeZlib::Method(b, j)) => a.ptr_eq(b) && i == j,
        (NativeZlib::StreamRefused(a), NativeZlib::StreamRefused(b)) => a == b,
        _ => false,
    }
}

fn native_zlib_new_handle(mode: f64) -> NativeValue {
    let props = runtime::Gc::new(NativeMap {
        null_prototype: false,
        symbol_properties: None,
        entries: Vec::new(),
        hash_index: NativeHashIndex::default(),
    });
    NativeValue::Zlib(NativeZlib::Handle(runtime::Gc::new(NativeZlibState {
        handle: runtime::zlib_handle_new(mode),
        props,
        write_state: NativeValue::Undefined,
    })))
}

/// `createInflate([options])` / `createDeflate([options])` (mode 2 / 1).
fn native_zlib_create(mode: f64, options: NativeValue) -> NativeValue {
    if !matches!(options, NativeValue::Undefined) {
        runtime::throw_error_code("js-rust: zlib stream options are not ported".into(), "JSR1031");
    }
    let handle = native_zlib_new_handle(mode);
    if let NativeValue::Zlib(NativeZlib::Handle(state)) = &handle {
        // DEFLATE (1) and DEFLATERAW (5) start at Z_DEFAULT_COMPRESSION.
        let level = if mode == 1.0 || mode == 5.0 { -1.0 } else { 0.0 };
        let native = state.with(|data| data.handle.clone());
        runtime::zlib_handle_init(&native, 15.0, level, 8.0, 0.0);
        // The stream installs its error callback on the handle.
        let props = state.with(|data| data.props.clone());
        native_record_set(&props, runtime::string("onerror"), NativeValue::Undefined);
    }
    let mut entries = vec![(runtime::string("_handle"), handle)];
    for (index, name) in NATIVE_ZLIB_STREAM_METHODS.iter().enumerate() {
        entries.push((runtime::string(name), NativeValue::Zlib(NativeZlib::StreamRefused(index as u8))));
    }
    NativeValue::Object(runtime::Gc::new(NativeMap {
        null_prototype: false,
        symbol_properties: None,
        entries,
        hash_index: NativeHashIndex::default(),
    }))
}

fn native_zlib_create_inflate(options: NativeValue) -> NativeValue {
    native_zlib_create(2.0, options)
}

fn native_zlib_create_deflate(options: NativeValue) -> NativeValue {
    native_zlib_create(1.0, options)
}

fn native_zlib_construct(zlib: &NativeZlib, args: Vec<NativeValue>) -> Option<NativeValue> {
    match zlib {
        NativeZlib::HandleClass => {
            let mode = native_compare_number(args.first().unwrap_or(&NativeValue::Undefined));
            Some(native_zlib_new_handle(mode))
        }
        _ => None,
    }
}

fn native_zlib_get(zlib: &NativeZlib, key: &runtime::JsString) -> NativeValue {
    match zlib {
        NativeZlib::HandleClass => match key.well_formed_utf8().unwrap_or("") {
            "name" => NativeValue::String(runtime::string("Zlib")),
            "length" => NativeValue::Number(1.0),
            _ => NativeValue::Undefined,
        },
        NativeZlib::Handle(state) => {
            if let Some(value) = state.with(|data| {
                data.props.with(|props| props.entries.iter().find(|(name, _)| name == key).map(|(_, value)| value.clone()))
            }) {
                return value;
            }
            let name = key.well_formed_utf8().unwrap_or("");
            if name == "constructor" {
                return NativeValue::Zlib(NativeZlib::HandleClass);
            }
            match NATIVE_ZLIB_HANDLE_METHODS.iter().position(|method| *method == name) {
                Some(index) => NativeValue::Zlib(NativeZlib::Method(state.clone(), index as u8)),
                None => NativeValue::Undefined,
            }
        }
        NativeZlib::Method(_, index) => match key.well_formed_utf8().unwrap_or("") {
            "name" => NativeValue::String(runtime::string(NATIVE_ZLIB_HANDLE_METHODS[*index as usize])),
            _ => NativeValue::Undefined,
        },
        NativeZlib::StreamRefused(index) => match key.well_formed_utf8().unwrap_or("") {
            "name" => NativeValue::String(runtime::string(NATIVE_ZLIB_STREAM_METHODS[*index as usize])),
            _ => NativeValue::Undefined,
        },
    }
}

fn native_zlib_set(zlib: &NativeZlib, key: &runtime::JsString, value: &NativeValue) -> bool {
    let NativeZlib::Handle(state) = zlib else {
        return false;
    };
    let props = state.with(|data| data.props.clone());
    native_record_set(&props, key.clone(), value.clone());
    true
}

fn native_zlib_own_keys(zlib: &NativeZlib) -> Vec<runtime::JsString> {
    match zlib {
        NativeZlib::Handle(state) => state.with(|data| data.props.with(|props| props.entries.iter().map(|(name, _)| name.clone()).collect())),
        _ => Vec::new(),
    }
}

fn native_zlib_call(zlib: NativeZlib, args: Vec<NativeValue>) -> NativeValue {
    let arg = |index: usize| args.get(index).cloned().unwrap_or(NativeValue::Undefined);
    let number = |index: usize| native_compare_number(&arg(index));
    match zlib {
        NativeZlib::HandleClass => {
            runtime::throw_type_error("Class constructor Zlib cannot be invoked without 'new'".into())
        }
        NativeZlib::Handle(_) => runtime::throw_type_error("value is not a function".into()),
        NativeZlib::StreamRefused(index) => runtime::throw_error_code(
            format!(
                "js-rust: zlib stream method {} is not ported (use the synchronous zlib APIs)",
                NATIVE_ZLIB_STREAM_METHODS[index as usize]
            ),
            "JSR1031",
        ),
        NativeZlib::Method(state, index) => {
            let handle = state.with(|data| data.handle.clone());
            match NATIVE_ZLIB_HANDLE_METHODS[index as usize] {
                "init" => {
                    // init(windowBits, level, memLevel, strategy, writeState,
                    //      processCallback, dictionary)
                    if !matches!(arg(6), NativeValue::Undefined) {
                        runtime::throw_error_code("js-rust: zlib handle dictionaries are not ported".into(), "JSR1031");
                    }
                    runtime::zlib_handle_init(&handle, number(0), number(1), number(2), number(3));
                    state.with_mut(|data| data.write_state = arg(4));
                    NativeValue::Undefined
                }
                "writeSync" => {
                    // writeSync(flush, in, in_off, in_len, out, out_off, out_len)
                    let input = native_value_bytes(&arg(1)).unwrap_or_else(|| runtime::bytes_empty());
                    let Some(output) = native_value_bytes(&arg(4)) else {
                        runtime::throw_type_error("zlib handle output must be a Buffer".into());
                    };
                    match runtime::zlib_handle_write_sync(&handle, number(0), &input, number(2), number(3), &output, number(5), number(6)) {
                        Ok((avail_out, avail_in)) => {
                            let write_state = state.with(|data| data.write_state.clone());
                            native_value_set(write_state.clone(), runtime::string("0"), NativeValue::Number(avail_out));
                            native_value_set(write_state, runtime::string("1"), NativeValue::Number(avail_in));
                        }
                        Err((message, errno, code)) => {
                            let receiver = NativeValue::Zlib(NativeZlib::Handle(state.clone()));
                            let onerror = native_zlib_get(&NativeZlib::Handle(state.clone()), &runtime::string("onerror"));
                            if native_value_is_function(&onerror) {
                                native_value_call_with_this(
                                    onerror,
                                    receiver,
                                    vec![
                                        NativeValue::String(runtime::JsString::from(message)),
                                        NativeValue::Number(errno),
                                        NativeValue::String(runtime::JsString::from(code)),
                                    ],
                                    "zlib onerror",
                                );
                            }
                        }
                    }
                    NativeValue::Undefined
                }
                "close" => {
                    runtime::zlib_handle_close(&handle);
                    NativeValue::Undefined
                }
                "reset" => {
                    runtime::zlib_handle_reset(&handle);
                    NativeValue::Undefined
                }
                "jsref" => NativeValue::Undefined,
                other => runtime::throw_error_code(format!("js-rust: zlib handle {other} is not ported"), "JSR1031"),
            }
        }
    }
}

// Streaming gzip/brotli/zstd codecs are not ported (explicit refusals).
fn native_zlib_gzip_refused(_options: NativeValue) -> NativeValue {
    runtime::throw_error_code("js-rust: zlib.createGzip streams are not ported".to_owned(), "JSR1031")
}

fn native_zlib_gunzip_refused(_options: NativeValue) -> NativeValue {
    runtime::throw_error_code("js-rust: zlib.createGunzip streams are not ported".to_owned(), "JSR1031")
}

fn native_zlib_unzip_refused(_options: NativeValue) -> NativeValue {
    runtime::throw_error_code("js-rust: zlib.createUnzip streams are not ported".to_owned(), "JSR1031")
}

fn native_zlib_brotli_compress_refused(_options: NativeValue) -> NativeValue {
    runtime::throw_error_code("js-rust: zlib.createBrotliCompress streams are not ported".to_owned(), "JSR1031")
}

fn native_zlib_brotli_decompress_refused(_options: NativeValue) -> NativeValue {
    runtime::throw_error_code("js-rust: zlib.createBrotliDecompress streams are not ported".to_owned(), "JSR1031")
}

fn native_zlib_zstd_compress_refused(_options: NativeValue) -> NativeValue {
    runtime::throw_error_code("js-rust: zlib.createZstdCompress streams are not ported".to_owned(), "JSR1031")
}

fn native_zlib_zstd_decompress_refused(_options: NativeValue) -> NativeValue {
    runtime::throw_error_code("js-rust: zlib.createZstdDecompress streams are not ported".to_owned(), "JSR1031")
}


fn native_zlib_create_inflate_raw(options: NativeValue) -> NativeValue {
    native_zlib_create(6.0, options)
}

fn native_zlib_create_deflate_raw(options: NativeValue) -> NativeValue {
    native_zlib_create(5.0, options)
}
