// `process.hrtime([time])`: a monotonic `[seconds, nanoseconds]` pair from an
// arbitrary origin (here, native process creation), or the difference from
// an earlier pair. Argument validation follows Node's ERR_INVALID_ARG_TYPE and
// ERR_OUT_OF_RANGE messages; non-number elements are refused.
fn native_process_hrtime(time: NativeValue) -> NativeValue {
    let now = runtime::process_hrtime_pair();
    let (seconds, nanos) = match time {
        NativeValue::Undefined => now,
        previous if native_value_is_array(&previous) => {
            let length = native_value_get(previous.clone(), runtime::string("length"));
            if !matches!(length, NativeValue::Number(count) if count == 2.0) {
                runtime::throw_range_error_code(
                    format!(
                        "The value of \"time\" is out of range. It must be 2. Received {}",
                        native_value_string(length)
                    ),
                    "ERR_OUT_OF_RANGE",
                );
            }
            let (NativeValue::Number(previous_seconds), NativeValue::Number(previous_nanos)) = (
                native_value_get(previous.clone(), runtime::string("0")),
                native_value_get(previous, runtime::string("1")),
            ) else {
                runtime::throw_error_code(
                    "js-rust: process.hrtime with non-number time elements is not ported".into(),
                    "JSR1031",
                );
            };
            let mut seconds = now.0 - previous_seconds;
            let mut nanos = now.1 - previous_nanos;
            if nanos < 0.0 {
                seconds -= 1.0;
                nanos += 1e9;
            }
            (seconds, nanos)
        }
        other => {
            let received = match &other {
                NativeValue::Undefined
                | NativeValue::Null
                | NativeValue::Number(_)
                | NativeValue::Boolean(_)
                | NativeValue::String(_) => native_util_inherits_received(&other),
                value => {
                    // Node names an object by its constructor.
                    let constructor = native_value_get(value.clone(), runtime::string("constructor"));
                    match native_value_get(constructor, runtime::string("name")) {
                        NativeValue::String(name) if !name.to_utf8_lossy().is_empty() => {
                            format!("an instance of {}", name.to_utf8_lossy())
                        }
                        _ => native_util_inherits_received(value),
                    }
                }
            };
            runtime::throw_type_error_code(
                format!("The \"time\" argument must be an instance of Array. Received {received}"),
                "ERR_INVALID_ARG_TYPE",
            );
        }
    };
    NativeValue::Array(runtime::array_new(vec![
        NativeValue::Number(seconds),
        NativeValue::Number(nanos),
    ]))
}

// `RegExp.prototype.test` reached as a function value on an erased RegExp
// (`check[0].test(software)` in ssh2's getCompatFlags).
fn native_regex_test_call(receiver: NativeValue, args: Vec<NativeValue>) -> NativeValue {
    let NativeValue::Regex(regex) = receiver else {
        runtime::throw_type_error(format!(
            "Method RegExp.prototype.test called on incompatible receiver {}",
            native_value_inspect(receiver)
        ));
    };
    let text = native_value_string(args.first().cloned().unwrap_or(NativeValue::Undefined));
    NativeValue::Boolean(runtime::regex_test(&regex, &text))
}

// Hash.prototype.update/digest/copy on an erased native hash handle.
#[allow(dead_code)]
fn native_crypto_hash_call(
    hash: &runtime::JsCryptoHash,
    recv: &NativeValue,
    method: &str,
    args: &[NativeValue],
    rebox: &dyn Fn(runtime::JsCryptoHash) -> NativeValue,
) -> NativeValue {
    match method {
        "update" => {
            let data = args.first().cloned().unwrap_or(NativeValue::Undefined);
            if let NativeValue::String(text) = &data {
                if let Some(encoding) = args.get(1)
                    && !matches!(encoding, NativeValue::Undefined)
                    && !matches!(encoding, NativeValue::String(name) if matches!(name.to_utf8_lossy().as_ref(), "utf8" | "utf-8"))
                {
                    runtime::throw_error_code(
                        "js-rust: Hash.update with a non-UTF-8 input encoding is not ported".into(),
                        "JSR1031",
                    );
                }
                let _ = runtime::crypto_hash_update_string(hash, text);
            } else if let Some(bytes) = native_value_bytes(&data) {
                let _ = runtime::crypto_hash_update_bytes(hash, &bytes);
            } else {
                runtime::throw_type_error_code(
                    format!(
                        "The \"data\" argument must be of type string or an instance of Buffer, TypedArray, or DataView. Received {}",
                        native_util_inherits_received(&data)
                    ),
                    "ERR_INVALID_ARG_TYPE",
                );
            }
            recv.clone()
        }
        "digest" => match args.first() {
            None | Some(NativeValue::Undefined) => {
                native_bytes_value(runtime::crypto_hash_digest_buffer(hash))
            }
            Some(NativeValue::String(encoding)) => {
                NativeValue::String(runtime::crypto_hash_digest_string_handle(hash, encoding))
            }
            Some(_) => runtime::throw_error_code(
                "js-rust: Hash.digest with a non-string encoding is not ported".into(),
                "JSR1031",
            ),
        },
        _ => rebox(runtime::crypto_hash_copy(hash)),
    }
}

// `String.prototype.replace` reached on an erased string (esprima's
// `messageFormat.replace(/%(\d)/g, function (whole, idx) { ... })`): a string
// or RegExp pattern with a string or callback replacement.
fn native_string_replace_call(receiver: NativeValue, args: Vec<NativeValue>) -> NativeValue {
    let subject = native_value_string(receiver);
    let pattern = args.first().cloned().unwrap_or(NativeValue::Undefined);
    let replacement = args.get(1).cloned().unwrap_or(NativeValue::Undefined);
    let callback = native_value_is_function(&replacement);
    match pattern {
        NativeValue::Regex(regex) if callback => NativeValue::String(runtime::regex_replace_captures(&subject, &regex, false, |matched| {
            let mut call_args = vec![NativeValue::String(matched.matched)];
            call_args.extend(matched.captures.into_iter().map(|capture| capture.map(NativeValue::String).unwrap_or(NativeValue::Undefined)));
            call_args.push(NativeValue::Number(matched.offset as f64));
            call_args.push(NativeValue::String(matched.input));
            if matched.groups.is_some() {
                runtime::throw_error_code("js-rust: replace callbacks with named groups are not ported".into(), "JSR1031");
            }
            native_value_string(native_value_call(replacement.clone(), call_args, "replace callback"))
        })),
        NativeValue::Regex(regex) => {
            let replacement = native_value_string(replacement);
            NativeValue::String(if runtime::regex_flags(&regex).to_utf8_lossy().contains('g') {
                runtime::regex_replace_all(&subject, &regex, &replacement)
            } else {
                runtime::regex_replace(&subject, &regex, &replacement)
            })
        }
        pattern => {
            let search = native_value_string(pattern);
            if callback {
                let found = runtime::string_index_of(&subject, &search, 0.0);
                if found < 0.0 {
                    return NativeValue::String(subject);
                }
                let offset = found as usize;
                let result = native_value_string(native_value_call(
                    replacement,
                    vec![NativeValue::String(search.clone()), NativeValue::Number(offset as f64), NativeValue::String(subject.clone())],
                    "replace callback",
                ));
                let units: Vec<u16> = subject.encode_utf16().collect();
                let end = offset + search.encode_utf16().count();
                let mut output: Vec<u16> = units[..offset].to_vec();
                output.extend(result.encode_utf16());
                output.extend_from_slice(&units[end..]);
                NativeValue::String(runtime::string_from_utf16(&output))
            } else {
                NativeValue::String(runtime::string_replace(&subject, &search, &native_value_string(replacement)))
            }
        }
    }
}

// `Array.apply(thisArg, list)` is `Array(...list)` (redeyed's
// `Array.apply(0, Array(n)).join(' ')`): one numeric argument is a length
// with holes (RangeError when invalid); otherwise the values themselves.
#[allow(dead_code)]
fn native_array_apply_construct(list: NativeValue) -> NativeValue {
    let values = match &list {
        NativeValue::Undefined | NativeValue::Null => Vec::new(),
        // Holes in the argument list (`Array(n)`) are read as undefined.
        NativeValue::Array(array) => (0..runtime::array_len(array) as usize)
            .map(|index| {
                if runtime::array_state(array, index as f64) == 1.0 {
                    runtime::array_get(array, index as f64)
                } else {
                    NativeValue::Undefined
                }
            })
            .collect(),
        _ => native_value_apply_arguments(&list),
    };
    if let [NativeValue::Number(length)] = values.as_slice() {
        let array = runtime::array_new(Vec::<NativeValue>::new());
        runtime::array_set_length(&array, *length);
        return NativeValue::Array(array);
    }
    NativeValue::Array(runtime::array_new(values))
}

// Promise.prototype.then/catch on an erased Promise: a new promise settled by
// the handler's result (a returned promise is followed); a handler that throws
// rejects it; a missing handler passes the outcome through.
#[allow(dead_code)]
fn native_promise_then_call(
    source: runtime::JsPromise<NativeValue>,
    fulfilled: Option<NativeValue>,
    rejected: Option<NativeValue>,
) -> NativeValue {
    let target = runtime::promise_new();
    let result = target.clone();
    let callable = |handler: Option<NativeValue>| handler.filter(native_value_is_function);
    let (fulfilled, rejected) = (callable(fulfilled), callable(rejected));
    runtime::promise_then(
        &source,
        Box::new(move |outcome| {
            let (handler, argument) = match outcome {
                Ok(value) => match fulfilled {
                    Some(handler) => (handler, value),
                    None => {
                        let _ = runtime::promise_fulfill(&target, value);
                        return;
                    }
                },
                Err(reason) => match rejected {
                    Some(handler) => (handler, native_caught(reason)),
                    None => {
                        let _ = runtime::promise_reject(&target, reason);
                        return;
                    }
                },
            };
            match std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                native_value_call(handler, vec![argument], "promise reaction")
            })) {
                Ok(NativeValue::Promise(next)) => {
                    let target = target.clone();
                    runtime::promise_then(
                        &next,
                        Box::new(move |outcome| match outcome {
                            Ok(value) => {
                                let _ = runtime::promise_fulfill(&target, value);
                            }
                            Err(reason) => {
                                let _ = runtime::promise_reject(&target, reason);
                            }
                        }),
                    );
                }
                Ok(value) => {
                    let _ = runtime::promise_fulfill(&target, value);
                }
                Err(payload) => {
                    let _ = runtime::promise_reject(&target, runtime::caught_from_panic(payload));
                }
            }
        }),
    );
    NativeValue::Promise(result)
}

// `then`/`catch` (method ids 26/27) called on their Promise receiver.
#[allow(dead_code)]
fn native_promise_method_call(method: u8, receiver: NativeValue, args: Vec<NativeValue>) -> NativeValue {
    let NativeValue::Promise(promise) = receiver else {
        runtime::throw_type_error(format!(
            "Method Promise.prototype.{} called on incompatible receiver {}",
            if method == 26 { "then" } else { "catch" },
            native_value_inspect(receiver)
        ));
    };
    if method == 26 {
        native_promise_then_call(promise, args.first().cloned(), args.get(1).cloned())
    } else {
        native_promise_then_call(promise, None, args.first().cloned())
    }
}
