// Legacy `assert.equal(actual, expected[, message])` / `notEqual`: loose
// equality where NaN equals NaN, and Node's generated "A == B" / "A != B"
// message for primitive operands.
fn native_assert_operand(value: &NativeValue) -> String {
    match value {
        NativeValue::String(text) => runtime::assert_inspect_string(&text.to_utf8_lossy()),
        NativeValue::Undefined
        | NativeValue::Null
        | NativeValue::Number(_)
        | NativeValue::Boolean(_)
        | NativeValue::BigInt(_)
        | NativeValue::Symbol(_) => native_value_inspect(value.clone()),
        _ => runtime::throw_error_code(
            "js-rust: assert.equal failure messages for object operands are not ported".into(),
            "JSR1031",
        ),
    }
}

fn native_assert_loose(actual: NativeValue, expected: NativeValue, message: NativeValue, negate: bool) {
    let both_nan = matches!((&actual, &expected), (NativeValue::Number(left), NativeValue::Number(right)) if left.is_nan() && right.is_nan());
    let equal = both_nan || native_value_abstract_eq(&actual, &expected);
    if equal != negate {
        return;
    }
    match message {
        NativeValue::Undefined => runtime::assert_fail(format!(
            "{} {} {}",
            native_assert_operand(&actual),
            if negate { "!=" } else { "==" },
            native_assert_operand(&expected)
        )),
        NativeValue::String(text) => runtime::assert_fail(text.to_utf8_lossy().to_owned()),
        NativeValue::Number(_) | NativeValue::Boolean(_) | NativeValue::Null | NativeValue::BigInt(_) => {
            runtime::assert_fail(native_value_string(message).to_utf8_lossy().to_owned())
        }
        _ => runtime::throw_error_code(
            "js-rust: assert.equal with a non-primitive message is not ported".into(),
            "JSR1031",
        ),
    }
}
