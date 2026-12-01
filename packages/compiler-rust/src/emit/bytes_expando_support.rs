// Ordinary own properties on typed array objects (ssh2 keeps a parse cursor as
// `buf._pos`). Each typed array object owns its table in the runtime extension
// slot: views over the same storage and copies start without properties, as
// in JavaScript. Integer-indexed keys stay element accesses.
fn native_bytes_expando<T: runtime::ByteElement>(
    bytes: &runtime::JsBytes<T>,
    create: bool,
) -> Option<runtime::Gc<NativeRecordData>> {
    if let Some(existing) = runtime::bytes_extension(bytes)
        && let Ok(store) = existing.downcast::<runtime::Gc<NativeRecordData>>()
    {
        return Some((*store).clone());
    }
    if !create {
        return None;
    }
    let store = runtime::Gc::new(NativeMap {
        null_prototype: false,
        symbol_properties: None,
        entries: Vec::new(),
        hash_index: NativeHashIndex::default(),
    });
    let held = std::rc::Rc::new(store.clone());
    let traced = std::rc::Rc::downgrade(&held);
    runtime::bytes_set_extension(
        bytes,
        held,
        std::rc::Rc::new(move |tracer| {
            if let Some(store) = traced.upgrade() {
                tracer.edge(&*store);
            }
        }),
    );
    Some(store)
}

/// `[[Get]]` of a non-element key that no typed-array accessor answered: an
/// own property, else `undefined` for names the prototype does not define.
/// Prototype methods read as values keep the explicit boundary.
fn native_bytes_expando_get<T: runtime::ByteElement>(
    bytes: &runtime::JsBytes<T>,
    key: &runtime::JsString,
    buffer: bool,
) -> NativeValue {
    if let Some(store) = native_bytes_expando(bytes, false)
        && let Some(value) = store.with(|data| {
            data.entries
                .iter()
                .find(|(name, _)| name == key)
                .map(|(_, value)| value.clone())
        })
    {
        return value;
    }
    if native_bytes_prototype_has_key(key, buffer) {
        runtime::throw_type_error("js-rust: erased typed array member requires a typed receiver".into());
    }
    NativeValue::Undefined
}

fn native_bytes_expando_set<T: runtime::ByteElement>(
    bytes: &runtime::JsBytes<T>,
    key: runtime::JsString,
    field: NativeValue,
    buffer: bool,
) {
    if native_bytes_prototype_has_key(&key, buffer) {
        runtime::throw_error_code(
            format!("js-rust: assigning typed array prototype member '{key}' is not ported"),
            "JSR1031",
        );
    }
    let store = native_bytes_expando(bytes, true).expect("created expando table");
    native_record_set(&store, key, field);
}

fn native_bytes_expando_keys<T: runtime::ByteElement>(bytes: &runtime::JsBytes<T>) -> Vec<runtime::JsString> {
    native_bytes_expando(bytes, false)
        .map(|store| store.with(|data| data.entries.iter().map(|(name, _)| name.clone()).collect()))
        .unwrap_or_default()
}
