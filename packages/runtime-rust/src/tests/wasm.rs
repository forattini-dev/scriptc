    fn wasm_export_index(instance: &JsWasmInstance, name: &str) -> usize {
        wasm_instance_exports(instance)
            .into_iter()
            .find(|export| export.name == name && export.kind == 0)
            .map(|export| export.index as usize)
            .expect("exported function")
    }

    // (module (func (export "op") (param i32 i32) (result i32)
    //   local.get 0 local.get 1 <opcode>))
    fn wasm_binary_op_module(opcode: u8) -> Vec<u8> {
        vec![
            0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00, // magic, version
            0x01, 0x07, 0x01, 0x60, 0x02, 0x7f, 0x7f, 0x01, 0x7f, // type (i32 i32)->i32
            0x03, 0x02, 0x01, 0x00, // function 0 : type 0
            0x07, 0x06, 0x01, 0x02, b'o', b'p', 0x00, 0x00, // export "op"
            0x0a, 0x09, 0x01, 0x07, 0x00, 0x20, 0x00, 0x20, 0x01, opcode, 0x0b,
        ]
    }

    #[test]
    fn wasm_exported_function_computes_and_traps_like_v8() {
        let module = wasm_compile(&wasm_binary_op_module(0x6a));
        let instance = wasm_instantiate(&module, Vec::new(), Vec::new(), None);
        let op = wasm_export_index(&instance, "op");
        let result = wasm_call(&instance, op, vec![WasmValue::I32(i32::MAX), WasmValue::I32(2)]);
        assert!(matches!(result.as_slice(), [WasmValue::I32(value)] if *value == i32::MIN + 1));

        let module = wasm_compile(&wasm_binary_op_module(0x6d));
        let instance = wasm_instantiate(&module, Vec::new(), Vec::new(), None);
        let op = wasm_export_index(&instance, "op");
        let result = wasm_call(&instance, op, vec![WasmValue::I32(-7), WasmValue::I32(2)]);
        assert!(matches!(result.as_slice(), [WasmValue::I32(-3)]));
        for (left, right, message) in [(1, 0, "divide by zero"), (i32::MIN, -1, "divide result unrepresentable")] {
            let payload = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                wasm_call(&instance, op, vec![WasmValue::I32(left), WasmValue::I32(right)])
            }))
            .expect_err("trap");
            let caught = caught_from_panic(payload);
            assert_eq!(caught_error_name(&caught).as_ref(), "RuntimeError");
            assert_eq!(error_message(&caught_error_value(&caught)).as_ref(), message);
        }

        let payload = std::panic::catch_unwind(|| {
            wasm_compile(&[0x00, 0x61, 0x73, 0x6d, 0x02, 0, 0, 0]);
        })
        .expect_err("bad version");
        assert_eq!(caught_error_name(&caught_from_panic(payload)).as_ref(), "CompileError");
    }

    #[test]
    fn wasm_emscripten_poly1305_matches_rfc8439() {
        let module = wasm_compile(include_bytes!("poly1305.wasm"));
        let imports = wasm_module_imports(&module);
        assert_eq!(imports.len(), 1);
        let grow_requests = Rc::new(Cell::new(0));
        let seen = grow_requests.clone();
        let resize_heap: WasmHostFn = Rc::new(move |_args, results| {
            seen.set(seen.get() + 1);
            results.iter().map(|_| WasmValue::I32(0)).collect()
        });
        let instance = wasm_instantiate(&module, vec![resize_heap], Vec::new(), None);
        wasm_call(&instance, wasm_export_index(&instance, "c"), Vec::new());
        let malloc = wasm_export_index(&instance, "h");
        let alloc = |size: i32| match wasm_call(&instance, malloc, vec![WasmValue::I32(size)]).as_slice() {
            [WasmValue::I32(pointer)] => *pointer,
            other => panic!("malloc returned {other:?}"),
        };
        let key = [
            0x85, 0xd6, 0xbe, 0x78, 0x57, 0x55, 0x6d, 0x33, 0x7f, 0x44, 0x52, 0xfe, 0x42, 0xd5, 0x06, 0xa8,
            0x01, 0x03, 0x80, 0x8a, 0xfb, 0x0d, 0xb2, 0xfd, 0x4a, 0xbf, 0xf6, 0xaf, 0x41, 0x49, 0xf5, 0x1b,
        ];
        let message = b"Cryptographic Forum Research Group";
        let out = alloc(16);
        let key_pointer = alloc(32);
        let message_pointer = alloc(message.len() as i32);
        let memory = wasm_memory_buffer(&instance);
        for (index, byte) in key.iter().enumerate() {
            bytes_set(&memory, f64::from(key_pointer) + index as f64, f64::from(*byte));
        }
        for (index, byte) in message.iter().enumerate() {
            bytes_set(&memory, f64::from(message_pointer) + index as f64, f64::from(*byte));
        }
        let auth = wasm_export_index(&instance, "d");
        let result = wasm_call(
            &instance,
            auth,
            vec![
                WasmValue::I32(out),
                WasmValue::I32(message_pointer),
                WasmValue::I32(message.len() as i32),
                WasmValue::I32(message_pointer),
                WasmValue::I32(0),
                WasmValue::I32(key_pointer),
            ],
        );
        assert!(result.is_empty());
        let memory = wasm_memory_buffer(&instance);
        let tag = (0..16)
            .map(|index| format!("{:02x}", bytes_get(&memory, f64::from(out) + f64::from(index)) as u8))
            .collect::<String>();
        assert_eq!(tag, "a8061dc1305136c6c22b8baf0c0127a9");
        assert_eq!(grow_requests.get(), 0);
        assert_eq!(wasm_memory_grow(&instance, 1), Some(256));
        assert_eq!(wasm_memory_pages(&instance), 257);
        assert_eq!(bytes_len(&wasm_memory_buffer(&instance)) as usize, 257 * 65536);
    }
