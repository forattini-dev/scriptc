// `Buffer.isEncoding(encoding)`: a non-empty string naming one of Node's
// Buffer encodings (case-insensitive); every other value is false.
#[allow(dead_code)]
fn native_buffer_is_encoding(value: NativeValue) -> bool {
    let NativeValue::String(name) = value else {
        return false;
    };
    matches!(
        name.to_utf8_lossy().to_ascii_lowercase().as_str(),
        "utf8"
            | "utf-8"
            | "ucs2"
            | "ucs-2"
            | "utf16le"
            | "utf-16le"
            | "latin1"
            | "binary"
            | "base64"
            | "base64url"
            | "hex"
            | "ascii"
    )
}

// `Buffer.concat(list[, totalLength])` over an erased JavaScript list: each
// element must be a Uint8Array view (Node's ERR_INVALID_ARG_TYPE otherwise).
#[allow(dead_code)]
fn native_buffer_concat_dyn(list: NativeValue, total: NativeValue) -> runtime::JsBytes<u8> {
    if !native_value_is_array(&list) {
        runtime::throw_type_error_code(
            format!(
                "The \"list\" argument must be an instance of Array. Received {}",
                native_util_inherits_received(&list)
            ),
            "ERR_INVALID_ARG_TYPE",
        );
    }
    let NativeValue::Number(length) = native_value_get(list.clone(), runtime::string("length")) else {
        unreachable!("arrays have a numeric length")
    };
    let mut items = Vec::with_capacity(length as usize);
    for index in 0..length as usize {
        let item = native_value_get(list.clone(), runtime::string(&index.to_string()));
        let Some(bytes) = native_value_bytes(&item) else {
            runtime::throw_type_error_code(
                format!(
                    "The \"list[{index}]\" argument must be an instance of Buffer or Uint8Array. Received {}",
                    native_util_inherits_received(&item)
                ),
                "ERR_INVALID_ARG_TYPE",
            );
        };
        items.push(bytes);
    }
    let items = runtime::array_new(items);
    match total {
        NativeValue::Undefined => runtime::buffer_concat(&items),
        NativeValue::Number(total) => runtime::buffer_concat_len(&items, total),
        other => runtime::throw_type_error_code(
            format!(
                "The \"length\" argument must be of type number. Received {}",
                native_util_inherits_received(&other)
            ),
            "ERR_INVALID_ARG_TYPE",
        ),
    }
}

// `Object.getOwnPropertyDescriptors(target)`: own string keys (array
// `length` included, like getOwnPropertyNames) and own symbols, each mapped
// to `Object.getOwnPropertyDescriptor(target, key)`.
#[allow(dead_code)]
fn native_own_property_descriptors(target: NativeValue) -> NativeValue {
    if matches!(target, NativeValue::Undefined | NativeValue::Null) {
        runtime::throw_type_error("Cannot convert undefined or null to object".into());
    }
    let mut names = native_value_own_keys(&target);
    if native_value_is_array(&target) && !names.iter().any(|key| key == "length") {
        names.push(runtime::string("length"));
    }
    let mut entries = Vec::with_capacity(names.len());
    for name in names {
        let descriptor = native_own_property_descriptor(target.clone(), NativeValue::String(name.clone()));
        if !matches!(descriptor, NativeValue::Undefined) {
            js_data_set(&mut entries, name, descriptor);
        }
    }
    let result = NativeValue::Object(runtime::Gc::new(NativeMap {
        null_prototype: false,
        symbol_properties: None,
        entries,
        hash_index: NativeHashIndex::default(),
    }));
    for key in native_value_own_symbols(&target) {
        let descriptor = native_own_property_descriptor(target.clone(), NativeValue::Symbol(key.clone()));
        if matches!(descriptor, NativeValue::Undefined) {
            continue;
        }
        native_value_symbol_define(result.clone(), key, runtime::DataDescriptor {
            value: Some(descriptor),
            writable: Some(true),
            enumerable: Some(true),
            configurable: Some(true),
        });
    }
    result
}
