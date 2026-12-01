// `diagnostics_channel.tracingChannel(name)` (pino's `asJson` tracing): the
// five `tracing:<name>:<event>` channels, `hasSubscribers`, `traceSync`, and
// handler-object `subscribe`/`unsubscribe`. Async tracing (`tracePromise`,
// `traceCallback`) throws JSR1031 until it is ported.
const NATIVE_TRACE_EVENTS: [&str; 5] = ["start", "end", "asyncStart", "asyncEnd", "error"];

fn native_diagnostics_publish(handle: f64, message: NativeValue) {
    let (channel_name, subscribers) = runtime::diagnostics_snapshot::<NativeValue>(handle);
    for subscriber in subscribers {
        let _ = native_value_call(
            subscriber,
            vec![message.clone(), NativeValue::String(channel_name.clone())],
            "diagnostics_channel subscriber",
        );
    }
}

fn native_tracing_event(handle: f64, event: usize) -> f64 {
    runtime::diagnostics_tracing_event_channel::<NativeValue>(handle, event as f64)
}

fn native_tracing_channel_get(handle: f64, key: &runtime::JsString) -> NativeValue {
    let name = key.well_formed_utf8().unwrap_or("");
    if let Some(event) = NATIVE_TRACE_EVENTS.iter().position(|event| *event == name) {
        return NativeValue::DiagnosticsChannel(native_tracing_event(handle, event));
    }
    match name {
        "hasSubscribers" => NativeValue::Boolean(runtime::diagnostics_tracing_has_subscribers::<NativeValue>(handle)),
        "traceSync" => NativeValue::TracingChannelMethod(handle, 0),
        "tracePromise" => NativeValue::TracingChannelMethod(handle, 1),
        "traceCallback" => NativeValue::TracingChannelMethod(handle, 2),
        "subscribe" => NativeValue::TracingChannelMethod(handle, 3),
        "unsubscribe" => NativeValue::TracingChannelMethod(handle, 4),
        _ => NativeValue::Undefined,
    }
}

fn native_tracing_channel_call(handle: f64, method: u8, args: Vec<NativeValue>) -> NativeValue {
    let arg = |index: usize| args.get(index).cloned().unwrap_or(NativeValue::Undefined);
    match method {
        // Node's TracingChannel#traceSync(fn, context = {}, thisArg, ...args).
        0 => {
            let function = arg(0);
            let this_arg = arg(2);
            let rest = args.iter().skip(3).cloned().collect::<Vec<_>>();
            if !runtime::diagnostics_tracing_has_subscribers::<NativeValue>(handle) {
                return native_value_call_with_this(function, this_arg, rest, "traceSync");
            }
            let context = match arg(1) {
                NativeValue::Undefined => NativeValue::Object(runtime::Gc::new(NativeMap {
                    null_prototype: false,
                    symbol_properties: None,
                    entries: Vec::new(),
                    hash_index: NativeHashIndex::default(),
                })),
                context => context,
            };
            native_diagnostics_publish(native_tracing_event(handle, 0), context.clone());
            let outcome = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                native_value_call_with_this(function, this_arg, rest, "traceSync")
            }));
            match outcome {
                Ok(result) => {
                    native_value_set(context.clone(), runtime::string("result"), result.clone());
                    native_diagnostics_publish(native_tracing_event(handle, 1), context);
                    result
                }
                Err(payload) => {
                    let caught = runtime::caught_from_panic(payload);
                    native_value_set(context.clone(), runtime::string("error"), native_caught(caught.clone()));
                    native_diagnostics_publish(native_tracing_event(handle, 4), context.clone());
                    native_diagnostics_publish(native_tracing_event(handle, 1), context);
                    runtime::rethrow_caught(caught)
                }
            }
        }
        1 | 2 => runtime::throw_error_code(
            format!(
                "js-rust: TracingChannel#{} is not ported",
                if method == 1 { "tracePromise" } else { "traceCallback" }
            ),
            "JSR1031",
        ),
        // subscribe(handlers) / unsubscribe(handlers): one subscriber per event.
        3 | 4 => {
            let handlers = arg(0);
            let mut all = true;
            for (event, name) in NATIVE_TRACE_EVENTS.iter().enumerate() {
                let callback = native_value_get(handlers.clone(), runtime::string(name));
                if matches!(callback, NativeValue::Undefined | NativeValue::Null) {
                    continue;
                }
                let identity = native_function_properties(&callback)
                    .unwrap_or_else(|| runtime::throw_type_error("diagnostics_channel subscriber must be a function".into()))
                    .identity();
                let channel = native_tracing_event(handle, event);
                if method == 3 {
                    runtime::diagnostics_chan_subscribe(channel, identity, callback);
                } else {
                    all &= runtime::diagnostics_chan_unsubscribe::<NativeValue>(channel, identity);
                }
            }
            if method == 3 { NativeValue::Undefined } else { NativeValue::Boolean(all) }
        }
        _ => unreachable!("validated tracing channel method"),
    }
}
