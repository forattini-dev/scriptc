// `http2.constants` (grpc-js destructures header and status names at module
// load): one data object, with Node's non-writable, non-configurable
// descriptors and its non-enumerable NGHTTP2_HCAT_* / NV_FLAG / ERR entries.
thread_local! {
    static NATIVE_HTTP2_CONSTANTS_VALUE: std::cell::RefCell<Option<NativeValue>> = const { std::cell::RefCell::new(None) };
}
fn native_http2_constants() -> NativeValue {
    NATIVE_HTTP2_CONSTANTS_VALUE.with(|slot| {
        slot.borrow_mut()
            .get_or_insert_with(|| {
                let object = NativeValue::Object(runtime::Gc::new(NativeMap {
                    null_prototype: false,
                    symbol_properties: None,
                    entries: Vec::new(),
                    hash_index: NativeHashIndex::default(),
                }));
                for (name, value, enumerable) in NATIVE_HTTP2_CONSTANTS.iter() {
                    let value = match value {
                        Http2Constant::Number(number) => NativeValue::Number(*number),
                        Http2Constant::Text(text) => NativeValue::String(runtime::string(text)),
                    };
                    let descriptor = runtime::DataDescriptor {
                        value: Some(value),
                        writable: Some(false),
                        enumerable: Some(*enumerable),
                        configurable: Some(false),
                    };
                    native_define_ordinary_data_descriptor(&object, &runtime::string(name), descriptor);
                }
                object
            })
            .clone()
    })
}
