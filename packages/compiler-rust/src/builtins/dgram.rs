use super::{Api, Builtin, Implementation, Lowering};
use crate::ir::Type;

pub fn apis() -> Vec<Api> {
    vec![Api::native(
        "dgram",
        "createSocket",
        Lowering::Direct,
        vec![
            Builtin {
                ir: "dgram.createSocketType",
                args: vec![Type::String],
                result: Type::Dyn,
                implementation: Implementation::Emitter("network"),
            },
            Builtin {
                ir: "dgram.createSocketOptions",
                args: vec![Type::Dyn],
                result: Type::Dyn,
                implementation: Implementation::Emitter("network"),
            },
        ],
        "UDP socket from a 'udp4'/'udp6' type or a { type, reuseAddr } options object; returns the shared native Socket view with bind/send/close/address, message/error/listening/close events and socket option setters",
        &["tests/corpus/rust-native-dgram/main.ts"],
    )]
}
