// node:dgram sockets reached as dynamic values. The runtime owns the UDP
// handle and its event delivery; this table owns the JavaScript listeners so
// on/once/off/removeListener keep function identity, and is stored in the
// socket's own extension slot (traced with it, released on close).
#[derive(Default)]
struct NativeDgramTable {
    // message, error, listening, close, connect
    lists: [Vec<(NativeValue, bool)>; 5],
    registered: [bool; 5],
}

impl NativeDgramTable {
    fn trace(&self, tracer: &mut runtime::Tracer<'_>) {
        for list in &self.lists {
            for (listener, _) in list {
                listener.trace_native(tracer);
            }
        }
    }
}

fn native_dgram_truthy(value: &NativeValue) -> bool {
    match value {
        NativeValue::Undefined | NativeValue::Null => false,
        NativeValue::Boolean(value) => *value,
        NativeValue::Number(value) => *value != 0.0 && !value.is_nan(),
        NativeValue::String(value) => !value.is_empty(),
        _ => true,
    }
}

fn native_dgram_create(kind: &runtime::JsString, reuse_addr: bool) -> runtime::JsDgramSocket {
    match kind.well_formed_utf8().unwrap_or("") {
        "udp4" => runtime::dgram_create_socket_family(false, reuse_addr),
        "udp6" => runtime::dgram_create_socket_family(true, reuse_addr),
        _ => runtime::throw_type_error_code(
            "Bad socket type specified. Valid types are: udp4, udp6".into(),
            "ERR_SOCKET_BAD_TYPE",
        ),
    }
}

fn native_dgram_create_options(options: NativeValue) -> runtime::JsDgramSocket {
    let kind = match native_value_get(options.clone(), runtime::string("type")) {
        NativeValue::String(kind) => kind,
        _ => runtime::string(""),
    };
    let reuse_addr = native_dgram_truthy(&native_value_get(options, runtime::string("reuseAddr")));
    native_dgram_create(&kind, reuse_addr)
}

fn native_dgram_socket_value(socket: runtime::JsDgramSocket) -> NativeValue {
    let method = |index: u8| NativeValue::DgramSocketMethod(socket.clone(), index);
    NativeValue::Object(runtime::Gc::new(NativeMap {
        null_prototype: false,
        symbol_properties: None,
        entries: vec![
            (runtime::string("on"), method(0)),
            (runtime::string("addListener"), method(0)),
            (runtime::string("once"), method(1)),
            (runtime::string("off"), method(2)),
            (runtime::string("removeListener"), method(2)),
            (runtime::string("bind"), method(3)),
            (runtime::string("send"), method(4)),
            (runtime::string("close"), method(5)),
            (runtime::string("address"), method(6)),
            (runtime::string("setBroadcast"), method(7)),
            (runtime::string("setTTL"), method(8)),
            (runtime::string("setMulticastTTL"), method(9)),
            (runtime::string("setMulticastLoopback"), method(10)),
            (runtime::string("addMembership"), method(11)),
            (runtime::string("dropMembership"), method(12)),
            (runtime::string("setRecvBufferSize"), method(13)),
            (runtime::string("setSendBufferSize"), method(14)),
            (runtime::string("ref"), method(15)),
            (runtime::string("unref"), method(16)),
            (runtime::string("connect"), method(17)),
            (runtime::string("removeAllListeners"), method(18)),
        ],
        hash_index: NativeHashIndex::default(),
    }))
}

fn native_dgram_table(socket: &runtime::JsDgramSocket) -> std::rc::Rc<std::cell::RefCell<NativeDgramTable>> {
    if let Some(existing) = runtime::dgram_extension(socket)
        && let Ok(table) = existing.downcast::<std::cell::RefCell<NativeDgramTable>>()
    {
        return table;
    }
    let table = std::rc::Rc::new(std::cell::RefCell::new(NativeDgramTable::default()));
    let traced = std::rc::Rc::downgrade(&table);
    runtime::dgram_set_extension(
        socket,
        table.clone(),
        std::rc::Rc::new(move |tracer| {
            if let Some(table) = traced.upgrade() {
                table.borrow().trace(tracer);
            }
        }),
    );
    table
}

fn native_dgram_event(event: &runtime::JsString) -> usize {
    match event.well_formed_utf8().unwrap_or("") {
        "message" => 0,
        "error" => 1,
        "listening" => 2,
        "close" => 3,
        "connect" => 4,
        _ => runtime::throw_error_code(
            format!("js-rust: dgram.Socket event '{}' is not ported", event),
            "JSR1031",
        ),
    }
}

fn native_dgram_emit(
    table: &std::rc::Weak<std::cell::RefCell<NativeDgramTable>>,
    event: usize,
    receiver: &NativeValue,
    args: Vec<NativeValue>,
) {
    let Some(table) = table.upgrade() else { return };
    let snapshot = {
        let mut table = table.borrow_mut();
        let list = &mut table.lists[event];
        let snapshot = list.clone();
        list.retain(|(_, once)| !once);
        snapshot
    };
    for (listener, _) in snapshot {
        let _ = native_value_call_with_this(listener, receiver.clone(), args.clone(), "dgram.Socket listener");
    }
}

fn native_dgram_remote_info(address: runtime::JsString, family: runtime::JsString, port: f64, size: f64) -> NativeValue {
    NativeValue::Object(runtime::Gc::new(NativeMap {
        null_prototype: false,
        symbol_properties: None,
        entries: vec![
            (runtime::string("address"), NativeValue::String(address)),
            (runtime::string("family"), NativeValue::String(family)),
            (runtime::string("port"), NativeValue::Number(port)),
            (runtime::string("size"), NativeValue::Number(size)),
        ],
        hash_index: NativeHashIndex::default(),
    }))
}

fn native_dgram_listen(
    socket: &runtime::JsDgramSocket,
    receiver: &NativeValue,
    event: &runtime::JsString,
    listener: NativeValue,
    once: bool,
) {
    if !native_value_is_function(&listener) {
        runtime::throw_type_error_code(
            "The \"listener\" argument must be of type function".into(),
            "ERR_INVALID_ARG_TYPE",
        );
    }
    let index = native_dgram_event(event);
    let table = native_dgram_table(socket);
    let register = {
        let mut state = table.borrow_mut();
        state.lists[index].push((listener, once));
        !std::mem::replace(&mut state.registered[index], true)
    };
    if !register {
        return;
    }
    let weak = std::rc::Rc::downgrade(&table);
    let this = receiver.clone();
    let traced = receiver.clone();
    let trace: std::rc::Rc<dyn for<'a> Fn(&mut runtime::Tracer<'a>)> =
        std::rc::Rc::new(move |tracer| traced.trace_native(tracer));
    match index {
        0 => runtime::dgram_on_message(
            socket,
            std::rc::Rc::new(move |chunk, address, family, port, size| {
                let args = vec![native_dgram_chunk_value(chunk), native_dgram_remote_info(address, family, port, size)];
                native_dgram_emit(&weak, 0, &this, args);
            }),
            trace,
            false,
        ),
        1 => runtime::dgram_on_error(
            socket,
            std::rc::Rc::new(move |error| {
                let value = native_caught(runtime::caught_value(error));
                native_dgram_emit(&weak, 1, &this, vec![value]);
            }),
            trace,
            false,
        ),
        2 => runtime::dgram_on_listening(socket, std::rc::Rc::new(move || native_dgram_emit(&weak, 2, &this, Vec::new())), trace, false),
        3 => runtime::dgram_on_close(socket, std::rc::Rc::new(move || native_dgram_emit(&weak, 3, &this, Vec::new())), trace, false),
        _ => runtime::dgram_on_connect(socket, std::rc::Rc::new(move || native_dgram_emit(&weak, 4, &this, Vec::new())), trace, false),
    }
}

fn native_dgram_port(value: &NativeValue) -> f64 {
    let port = match value {
        NativeValue::Number(port) => Some(*port),
        NativeValue::String(text) if !text.is_empty() => Some(runtime::number_from_string(text)),
        _ => None,
    };
    match port {
        Some(port) if port.is_finite() && port.trunc() == port && port > 0.0 && port < 65_536.0 => port,
        _ => runtime::throw_range_error_code(
            format!("Port should be > 0 and < 65536. Received {}.", native_value_inspect(value.clone())),
            "ERR_SOCKET_BAD_PORT",
        ),
    }
}

fn native_dgram_payload(value: &NativeValue) -> Vec<u8> {
    match value {
        NativeValue::String(text) => text.as_bytes().to_vec(),
        NativeValue::Array(items) => runtime::array_values(items)
            .iter()
            .flat_map(native_dgram_payload)
            .collect(),
        other => match native_file_handle_bytes(other.clone()) {
            Some(bytes) => runtime::dgram_payload(&bytes),
            None => runtime::throw_type_error_code(
                "The \"buffer\" argument must be of type string or an instance of Buffer, TypedArray, or DataView".into(),
                "ERR_INVALID_ARG_TYPE",
            ),
        },
    }
}

fn native_dgram_send(socket: &runtime::JsDgramSocket, ipv6_default: bool, receiver: &NativeValue, args: Vec<NativeValue>) {
    let arg = |index: usize| args.get(index).cloned().unwrap_or(NativeValue::Undefined);
    let buffer = arg(0);
    let mut offset = arg(1);
    let mut length = arg(2);
    let mut port = arg(3);
    let mut address = arg(4);
    let mut callback = arg(5);
    let sliced = native_dgram_truthy(&address) || (native_dgram_truthy(&port) && !native_value_is_function(&port));
    if !sliced {
        callback = port;
        port = offset;
        address = length;
        offset = NativeValue::Undefined;
        length = NativeValue::Undefined;
    }
    let mut payload = native_dgram_payload(&buffer);
    if sliced {
        let start = match offset { NativeValue::Number(value) => runtime::to_uint32(value) as usize, _ => 0 };
        let count = match length { NativeValue::Number(value) => runtime::to_uint32(value) as usize, _ => 0 };
        if start > payload.len() {
            runtime::throw_range_error_code("\"offset\" is outside of buffer bounds".into(), "ERR_BUFFER_OUT_OF_BOUNDS");
        }
        if start + count > payload.len() {
            runtime::throw_range_error_code("\"length\" is outside of buffer bounds".into(), "ERR_BUFFER_OUT_OF_BOUNDS");
        }
        payload = payload[start..start + count].to_vec();
    }
    if native_value_is_function(&address) {
        callback = address;
        address = NativeValue::Undefined;
    }
    let port = native_dgram_port(&port);
    let host = match address {
        NativeValue::String(host) => host,
        NativeValue::Undefined | NativeValue::Null => runtime::string(if ipv6_default { "::1" } else { "127.0.0.1" }),
        other => runtime::throw_type_error_code(
            format!("The \"address\" argument must be of type string. Received {}", native_value_inspect(other)),
            "ERR_INVALID_ARG_TYPE",
        ),
    };
    if !native_value_is_function(&callback) {
        runtime::dgram_send_values(socket, payload, port, &host);
        return;
    }
    let invoke = callback.clone();
    let this = receiver.clone();
    let traced = NativeValue::Array(runtime::array_new(vec![callback, receiver.clone()]));
    runtime::dgram_send_values_callback(
        socket,
        payload,
        port,
        &host,
        std::rc::Rc::new(move |error, bytes| {
            let error = match error {
                Some(error) => native_caught(runtime::caught_value(error)),
                None => NativeValue::Null,
            };
            let _ = native_value_call_with_this(invoke.clone(), this.clone(), vec![error, NativeValue::Number(bytes)], "dgram.Socket send callback");
        }),
        std::rc::Rc::new(move |tracer| traced.trace_native(tracer)),
    );
}

fn native_dgram_number(value: &NativeValue, name: &str) -> f64 {
    match value {
        NativeValue::Number(value) => *value,
        other => runtime::throw_type_error_code(
            format!("The \"{name}\" argument must be of type number. Received {}", native_value_inspect(other.clone())),
            "ERR_INVALID_ARG_TYPE",
        ),
    }
}

fn native_dgram_string(value: &NativeValue, name: &str) -> runtime::JsString {
    match value {
        NativeValue::String(value) => value.clone(),
        other => runtime::throw_type_error_code(
            format!("The \"{name}\" argument must be of type string. Received {}", native_value_inspect(other.clone())),
            "ERR_INVALID_ARG_TYPE",
        ),
    }
}

fn native_dgram_socket_call(
    socket: runtime::JsDgramSocket,
    method: u8,
    receiver: NativeValue,
    args: Vec<NativeValue>,
) -> NativeValue {
    let arg = |index: usize| args.get(index).cloned().unwrap_or(NativeValue::Undefined);
    match method {
        0 | 1 => {
            let event = native_value_string(arg(0));
            native_dgram_listen(&socket, &receiver, &event, arg(1), method == 1);
            receiver
        }
        2 => {
            let index = native_dgram_event(&native_value_string(arg(0)));
            let listener = arg(1);
            let table = native_dgram_table(&socket);
            let mut table = table.borrow_mut();
            let list = &mut table.lists[index];
            if let Some(position) = list.iter().rposition(|(candidate, _)| native_value_eq(candidate, &listener)) {
                list.remove(position);
            }
            drop(table);
            receiver
        }
        3 => {
            let mut port = 0.0;
            let mut host = runtime::string("");
            let mut callback = NativeValue::Undefined;
            match arg(0) {
                NativeValue::Object(_) => {
                    let options = arg(0);
                    if let NativeValue::Number(value) = native_value_get(options.clone(), runtime::string("port")) {
                        port = value;
                    }
                    if let NativeValue::String(value) = native_value_get(options, runtime::string("address")) {
                        host = value;
                    }
                    callback = arg(1);
                }
                first => {
                    let mut rest = Vec::new();
                    if native_value_is_function(&first) {
                        callback = first;
                    } else {
                        if let NativeValue::Number(value) = first {
                            port = value;
                        }
                        rest = args.iter().skip(1).cloned().collect();
                    }
                    for value in rest {
                        match value {
                            NativeValue::String(value) => host = value,
                            value if native_value_is_function(&value) => callback = value,
                            _ => {}
                        }
                    }
                }
            }
            if native_value_is_function(&callback) {
                native_dgram_listen(&socket, &receiver, &runtime::string("listening"), callback, true);
            }
            runtime::dgram_bind(&socket, port, &host);
            receiver
        }
        4 => {
            let ipv6 = runtime::dgram_is_ipv6(&socket);
            native_dgram_send(&socket, ipv6, &receiver, args);
            NativeValue::Undefined
        }
        5 => {
            let callback = arg(0);
            if native_value_is_function(&callback) {
                native_dgram_listen(&socket, &receiver, &runtime::string("close"), callback, true);
            }
            runtime::dgram_close(&socket);
            receiver
        }
        6 => {
            let (address, family, port) = runtime::dgram_address(&socket);
            NativeValue::Object(runtime::Gc::new(NativeMap {
                null_prototype: false,
                symbol_properties: None,
                entries: vec![
                    (runtime::string("address"), NativeValue::String(address)),
                    (runtime::string("family"), NativeValue::String(family)),
                    (runtime::string("port"), NativeValue::Number(port)),
                ],
                hash_index: NativeHashIndex::default(),
            }))
        }
        7 => {
            runtime::dgram_set_broadcast(&socket, native_dgram_truthy(&arg(0)));
            NativeValue::Undefined
        }
        8 => NativeValue::Number(runtime::dgram_set_ttl(&socket, native_dgram_number(&arg(0), "ttl"))),
        9 => NativeValue::Number(runtime::dgram_set_multicast_ttl(&socket, native_dgram_number(&arg(0), "ttl"))),
        10 => NativeValue::Boolean(runtime::dgram_set_multicast_loopback(&socket, native_dgram_truthy(&arg(0)))),
        11 | 12 => {
            let group = native_dgram_string(&arg(0), "multicastAddress");
            let interface = match arg(1) {
                NativeValue::String(value) => Some(value),
                _ => None,
            };
            if method == 11 {
                runtime::dgram_add_membership(&socket, &group, interface.as_ref());
            } else {
                runtime::dgram_drop_membership(&socket, &group, interface.as_ref());
            }
            NativeValue::Undefined
        }
        13 => {
            runtime::dgram_set_recv_buffer_size(&socket, native_dgram_number(&arg(0), "size"));
            NativeValue::Undefined
        }
        14 => {
            runtime::dgram_set_send_buffer_size(&socket, native_dgram_number(&arg(0), "size"));
            NativeValue::Undefined
        }
        15 => {
            runtime::dgram_ref(&socket);
            receiver
        }
        16 => {
            runtime::dgram_unref(&socket);
            receiver
        }
        17 => {
            let port = native_dgram_port(&arg(0));
            let mut host = runtime::string("127.0.0.1");
            let mut callback = NativeValue::Undefined;
            for value in args.iter().skip(1).cloned() {
                match value {
                    NativeValue::String(value) => host = value,
                    value if native_value_is_function(&value) => callback = value,
                    _ => {}
                }
            }
            if native_value_is_function(&callback) {
                native_dgram_listen(&socket, &receiver, &runtime::string("connect"), callback, true);
            }
            runtime::dgram_connect(&socket, port, &host);
            NativeValue::Undefined
        }
        18 => {
            let table = native_dgram_table(&socket);
            let mut table = table.borrow_mut();
            match arg(0) {
                NativeValue::Undefined => table.lists.iter_mut().for_each(Vec::clear),
                event => {
                    let index = native_dgram_event(&native_value_string(event));
                    table.lists[index].clear();
                }
            }
            drop(table);
            receiver
        }
        _ => unreachable!("validated dgram.Socket method"),
    }
}
