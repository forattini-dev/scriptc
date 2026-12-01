// `Buffer` and the `buffer` module as runtime values (safer-buffer copies
// them key by key). Statics are callable values over the same runtime
// operations the static lowering uses. `Buffer(...)` without `new` (Node's
// deprecated form) and module members without a native implementation throw
// JSR1031 when called.
const NATIVE_BUFFER_STATICS: [&str; 11] = [
    "from",
    "copyBytesFrom",
    "of",
    "alloc",
    "allocUnsafe",
    "allocUnsafeSlow",
    "isBuffer",
    "compare",
    "isEncoding",
    "concat",
    "byteLength",
];
// BufferStatic indices beyond the Buffer statics: module-level functions.
const NATIVE_BUFFER_SLOW_BUFFER: u8 = 11;
const NATIVE_BUFFER_TRANSCODE: u8 = 12;
const NATIVE_BUFFER_IS_UTF8: u8 = 13;
const NATIVE_BUFFER_IS_ASCII: u8 = 14;
const NATIVE_BUFFER_BTOA: u8 = 15;
const NATIVE_BUFFER_ATOB: u8 = 16;
const NATIVE_BUFFER_RESOLVE_OBJECT_URL: u8 = 17;
// `Buffer[Symbol.species]`: Node's internal FastBuffer (a Uint8Array subclass
// whose instances are Buffers), used by ssh2 for zero-copy views.
const NATIVE_BUFFER_FAST: u8 = 18;

fn native_buffer_species() -> NativeValue {
    NativeValue::BufferStatic(NATIVE_BUFFER_FAST)
}

fn native_buffer_is_species(value: &NativeValue) -> bool {
    matches!(value, NativeValue::BufferStatic(NATIVE_BUFFER_FAST))
}

/// `new FastBuffer(arrayBuffer[, byteOffset[, length]])` is a shared view;
/// `new FastBuffer(size)` a zero-filled Buffer; a typed array or array-like
/// is copied, as for Uint8Array.
fn native_fast_buffer_construct(args: Vec<NativeValue>) -> NativeValue {
    let arg = |i: usize| args.get(i).cloned().unwrap_or(NativeValue::Undefined);
    match arg(0) {
        NativeValue::ArrayBuffer(source) => {
            let offset = match arg(1) {
                NativeValue::Undefined => 0.0,
                value => native_compare_number(&value),
            };
            let length = match arg(2) {
                NativeValue::Undefined => None,
                value => Some(native_compare_number(&value)),
            };
            native_bytes_value(runtime::buffer_array_buffer_view(&source, offset, length))
        }
        NativeValue::Undefined => native_bytes_value(runtime::buffer_alloc(0.0)),
        NativeValue::Number(size) => native_bytes_value(runtime::buffer_alloc(size)),
        other => {
            let copied = native_u8_from_dynamic(other);
            native_bytes_value(runtime::buffer_from_bytes(&copied))
        }
    }
}

thread_local! {
    static NATIVE_BUFFER_CONSTRUCTOR: std::cell::RefCell<Option<runtime::Gc<NativeRecordData>>> = const { std::cell::RefCell::new(None) };
    static NATIVE_BUFFER_MODULE: std::cell::RefCell<Option<runtime::Gc<NativeRecordData>>> = const { std::cell::RefCell::new(None) };
}

fn native_buffer_hidden(owner: &NativeValue, key: &str, value: NativeValue) {
    native_define_ordinary_data_descriptor(owner, &runtime::string(key), runtime::DataDescriptor {
        value: Some(value),
        writable: Some(false),
        enumerable: Some(false),
        configurable: Some(true),
    });
}

fn native_buffer_constructor_value() -> NativeValue {
    let store = NATIVE_BUFFER_CONSTRUCTOR.with(|slot| {
        slot.borrow_mut()
            .get_or_insert_with(|| {
                let store = runtime::Gc::new(NativeMap {
                    null_prototype: false,
                    symbol_properties: None,
                    entries: Vec::new(),
                    hash_index: NativeHashIndex::default(),
                });
                let owner = NativeValue::Object(store.clone());
                native_buffer_hidden(&owner, "length", NativeValue::Number(3.0));
                native_buffer_hidden(&owner, "name", NativeValue::String(runtime::string("Buffer")));
                let prototype = NativeValue::Object(runtime::Gc::new(NativeMap {
                    null_prototype: false,
                    symbol_properties: None,
                    entries: Vec::new(),
                    hash_index: NativeHashIndex::default(),
                }));
                native_buffer_hidden(&owner, "prototype", prototype);
                native_value_set(owner.clone(), runtime::string("poolSize"), NativeValue::Number(8192.0));
                for (index, name) in NATIVE_BUFFER_STATICS.iter().enumerate() {
                    native_value_set(owner.clone(), runtime::string(name), NativeValue::BufferStatic(index as u8));
                }
                store
            })
            .clone()
    });
    NativeValue::BufferConstructor(store)
}

fn native_buffer_module_value() -> NativeValue {
    let store = NATIVE_BUFFER_MODULE.with(|slot| {
        slot.borrow_mut()
            .get_or_insert_with(|| {
                let store = runtime::Gc::new(NativeMap {
                    null_prototype: false,
                    symbol_properties: None,
                    entries: Vec::new(),
                    hash_index: NativeHashIndex::default(),
                });
                let owner = NativeValue::Object(store.clone());
                let set = |key: &str, value: NativeValue| native_value_set(owner.clone(), runtime::string(key), value);
                set("Buffer", native_buffer_constructor_value());
                set("SlowBuffer", NativeValue::BufferStatic(NATIVE_BUFFER_SLOW_BUFFER));
                set("transcode", NativeValue::BufferStatic(NATIVE_BUFFER_TRANSCODE));
                set("isUtf8", NativeValue::BufferStatic(NATIVE_BUFFER_IS_UTF8));
                set("isAscii", NativeValue::BufferStatic(NATIVE_BUFFER_IS_ASCII));
                set("kMaxLength", NativeValue::Number(9_007_199_254_740_991.0));
                set("kStringMaxLength", NativeValue::Number(536_870_888.0));
                set("btoa", NativeValue::BufferStatic(NATIVE_BUFFER_BTOA));
                set("atob", NativeValue::BufferStatic(NATIVE_BUFFER_ATOB));
                let constants = NativeValue::Object(runtime::Gc::new(NativeMap {
                    null_prototype: false,
                    symbol_properties: None,
                    entries: Vec::new(),
                    hash_index: NativeHashIndex::default(),
                }));
                native_value_set(constants.clone(), runtime::string("MAX_LENGTH"), NativeValue::Number(9_007_199_254_740_991.0));
                native_value_set(constants.clone(), runtime::string("MAX_STRING_LENGTH"), NativeValue::Number(536_870_888.0));
                set("constants", constants);
                set("INSPECT_MAX_BYTES", NativeValue::Number(50.0));
                set("Blob", NativeValue::WebConstructor(1));
                set("resolveObjectURL", NativeValue::BufferStatic(NATIVE_BUFFER_RESOLVE_OBJECT_URL));
                set("File", NativeValue::WebConstructor(3));
                store
            })
            .clone()
    });
    NativeValue::Object(store)
}

fn native_buffer_static_name(index: u8) -> &'static str {
    match index {
        0..=10 => NATIVE_BUFFER_STATICS[index as usize],
        NATIVE_BUFFER_SLOW_BUFFER => "SlowBuffer",
        NATIVE_BUFFER_TRANSCODE => "transcode",
        NATIVE_BUFFER_IS_UTF8 => "isUtf8",
        NATIVE_BUFFER_IS_ASCII => "isAscii",
        NATIVE_BUFFER_BTOA => "btoa",
        NATIVE_BUFFER_ATOB => "atob",
        NATIVE_BUFFER_FAST => "FastBuffer",
        _ => "resolveObjectURL",
    }
}

fn native_buffer_size(value: &NativeValue) -> f64 {
    match value {
        NativeValue::Number(size) if *size >= 0.0 && size.is_finite() => *size,
        other => runtime::throw_type_error_code(
            format!("The \"size\" argument must be of type number. Received {}", native_value_inspect(other.clone())),
            "ERR_INVALID_ARG_TYPE",
        ),
    }
}

fn native_buffer_bytes_arg(value: &NativeValue, name: &str) -> runtime::JsBytes<u8> {
    native_value_bytes(value).unwrap_or_else(|| {
        runtime::throw_type_error_code(
            format!("The \"{name}\" argument must be an instance of Buffer or Uint8Array."),
            "ERR_INVALID_ARG_TYPE",
        )
    })
}

fn native_buffer_static_call(index: u8, args: Vec<NativeValue>) -> NativeValue {
    let arg = |i: usize| args.get(i).cloned().unwrap_or(NativeValue::Undefined);
    let encoding = |value: NativeValue| match value {
        NativeValue::String(encoding) => encoding,
        _ => runtime::string("utf8"),
    };
    let not_ported = |what: &str| -> ! {
        runtime::throw_error_code(format!("js-rust: buffer.{what} through a Buffer value is not ported"), "JSR1031")
    };
    if index == NATIVE_BUFFER_FAST {
        runtime::throw_type_error("Class constructor FastBuffer cannot be invoked without 'new'".into());
    }
    match index {
        // from(value[, encoding])
        0 => {
            if matches!(arg(1), NativeValue::Number(_)) {
                not_ported("from(arrayBuffer, byteOffset, length)");
            }
            native_bytes_value(native_buffer_from(arg(0), encoding(arg(1)), 0))
        }
        // copyBytesFrom(view[, offset[, length]])
        1 => {
            let view = native_buffer_bytes_arg(&arg(0), "view");
            let length = runtime::bytes_len(&view);
            let start = match arg(1) { NativeValue::Number(value) => value.min(length), _ => 0.0 };
            let end = match arg(2) { NativeValue::Number(value) => (start + value).min(length), _ => length };
            native_bytes_value(runtime::buffer_from_bytes(&runtime::bytes_slice(&view, start, end, false)))
        }
        // of(...items)
        2 => native_bytes_value(native_buffer_from(NativeValue::Array(runtime::array_new(args)), runtime::string("utf8"), 0)),
        // alloc(size[, fill[, encoding]])
        3 => {
            let buffer = runtime::buffer_alloc(native_buffer_size(&arg(0)));
            match arg(1) {
                NativeValue::Undefined => {}
                NativeValue::Number(value) => {
                    runtime::bytes_fill_num(&buffer, value, 0, 0.0, 0.0);
                }
                NativeValue::String(value) => {
                    runtime::bytes_fill_str(&buffer, &value, &encoding(arg(2)), 0, 0.0, 0.0);
                }
                other => {
                    let pattern = native_buffer_bytes_arg(&other, "fill");
                    runtime::bytes_fill(&buffer, &pattern, 0, 0.0, 0.0);
                }
            }
            native_bytes_value(buffer)
        }
        // allocUnsafe(size), allocUnsafeSlow(size), SlowBuffer(size): Node
        // leaves the contents unspecified; zero-filled storage is one of them.
        4 | 5 | NATIVE_BUFFER_SLOW_BUFFER => native_bytes_value(runtime::buffer_alloc(native_buffer_size(&arg(0)))),
        6 => NativeValue::Boolean(native_value_bytes(&arg(0)).is_some_and(|bytes| runtime::bytes_is_buffer(&bytes))),
        7 => {
            let left = native_buffer_bytes_arg(&arg(0), "buf1");
            let right = native_buffer_bytes_arg(&arg(1), "buf2");
            NativeValue::Number(runtime::bytes_compare(&left, &right, 0, 0.0, 0.0, 0.0, 0.0))
        }
        8 => NativeValue::Boolean(match arg(0) {
            NativeValue::String(value) => runtime::buffer_is_encoding(&value),
            _ => false,
        }),
        // concat(list[, totalLength])
        9 => {
            let NativeValue::Array(list) = arg(0) else {
                runtime::throw_type_error_code(
                    "The \"list\" argument must be an instance of Array.".into(),
                    "ERR_INVALID_ARG_TYPE",
                )
            };
            let parts = runtime::array_values(&list)
                .iter()
                .map(|value| native_buffer_bytes_arg(value, "list"))
                .collect::<Vec<_>>();
            let parts = runtime::array_new(parts);
            native_bytes_value(match arg(1) {
                NativeValue::Number(total) => runtime::buffer_concat_len(&parts, total),
                _ => runtime::buffer_concat(&parts),
            })
        }
        // byteLength(string|buffer[, encoding])
        10 => match arg(0) {
            value @ NativeValue::String(_) => NativeValue::Number(native_buffer_byte_length_dyn(value, &encoding(arg(1)))),
            NativeValue::ArrayBuffer(bytes) => NativeValue::Number(runtime::bytes_byte_len(&bytes)),
            other => NativeValue::Number(runtime::bytes_byte_len(&native_buffer_bytes_arg(&other, "string"))),
        },
        NATIVE_BUFFER_IS_UTF8 => NativeValue::Boolean(runtime::buffer_is_utf8(&native_buffer_bytes_arg(&arg(0), "input"))),
        NATIVE_BUFFER_IS_ASCII => {
            let bytes = native_buffer_bytes_arg(&arg(0), "input");
            let length = runtime::bytes_len(&bytes) as usize;
            NativeValue::Boolean((0..length).all(|index| runtime::bytes_get(&bytes, index as f64) < 128.0))
        }
        NATIVE_BUFFER_BTOA => NativeValue::String(runtime::string_btoa(&native_value_string(arg(0)))),
        NATIVE_BUFFER_ATOB => NativeValue::String(runtime::string_atob(&native_value_string(arg(0)))),
        other => not_ported(native_buffer_static_name(other)),
    }
}
