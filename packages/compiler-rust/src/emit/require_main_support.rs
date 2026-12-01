// `require.main` in a compiled binary: one stable Proxy over an empty object
// whose get trap (the argument, built by the frontend) throws JSR1031.
thread_local! {
    static NATIVE_REQUIRE_MAIN: std::cell::RefCell<Option<NativeValue>> = const { std::cell::RefCell::new(None) };
}
fn native_require_main(get: NativeValue) -> NativeValue {
    NATIVE_REQUIRE_MAIN.with(|slot| {
        slot.borrow_mut()
            .get_or_insert_with(|| {
                let target = NativeValue::Object(runtime::Gc::new(NativeMap {
                    null_prototype: false,
                    symbol_properties: None,
                    entries: Vec::new(),
                    hash_index: NativeHashIndex::default(),
                }));
                let handler = NativeValue::Object(runtime::Gc::new(NativeMap {
                    null_prototype: false,
                    symbol_properties: None,
                    entries: vec![(runtime::string("get"), get)],
                    hash_index: NativeHashIndex::default(),
                }));
                NativeValue::Proxy(runtime::Gc::new(NativeProxy {
                    target: Some(target),
                    handler: Some(handler),
                }))
            })
            .clone()
    })
}
