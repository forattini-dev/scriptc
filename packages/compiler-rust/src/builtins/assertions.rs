use super::*;

pub(super) fn apis() -> Vec<Api> {
    // Legacy loose `assert.equal/notEqual` (under `assert/strict` the same
    // names mean strictEqual/notStrictEqual, which are not ported).
    let legacy = [("equal", "assert.equal"), ("notEqual", "assert.notEqual")]
        .into_iter()
        .map(|(member, ir)| {
            Api::native(
                "assert",
                member,
                Lowering::Direct,
                vec![Builtin {
                    ir,
                    args: vec![Type::Dyn, Type::Dyn, Type::Dyn],
                    result: Type::Void,
                    implementation: Implementation::Emitter("values"),
                }],
                "Legacy loose (==, NaN-equal) assertion with an optional message and native AssertionError/ERR_ASSERTION failure; generated messages format primitive operands",
                &["tests/corpus/rust-native-assert-equal/main.cjs"],
            )
        })
        .collect::<Vec<_>>();
    ["assert", "assert/strict"]
        .into_iter()
        .map(|module| {
            Api::native(
                module,
                "ok",
                Lowering::Direct,
                vec![Builtin {
                    ir: "assert.ok",
                    args: vec![Type::Dyn, Type::String],
                    result: Type::Void,
                    implementation: Implementation::Emitter("values"),
                }],
                "Truthy assertion with an optional eagerly evaluated string message and native AssertionError/ERR_ASSERTION failure",
                &["tests/corpus/5355-node-assert/main.cjs"],
            )
        })
        .chain(legacy)
        .collect()
}
