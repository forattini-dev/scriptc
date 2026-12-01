// node:crypto members ssh2 evaluates while loading: one-shot sign/verify
// (Ed25519 and RSA-SHA256 PEM keys), randomFillSync and the algorithm lists.
// Session-time members that are not ported yet throw JSR1031 when called.
fn native_crypto_payload(value: NativeValue, name: &str) -> Vec<u8> {
    match value {
        NativeValue::String(text) => text.as_bytes().to_vec(),
        other => match native_value_bytes(&other) {
            Some(bytes) => runtime::crypto_one_shot_payload(&bytes),
            None => runtime::throw_type_error_code(
                format!("The \"{name}\" argument must be an instance of Buffer, TypedArray, or DataView."),
                "ERR_INVALID_ARG_TYPE",
            ),
        },
    }
}

fn native_crypto_one_shot_key(value: NativeValue) -> runtime::JsString {
    if let Some(bytes) = native_value_bytes(&value) {
        return runtime::bytes_to_string_checked(&bytes, &runtime::string("utf8"));
    }
    let (key, passphrase) = native_crypto_sign_key(value);
    if passphrase.is_some() {
        runtime::throw_error_code(
            "js-rust: crypto.sign/verify with an encrypted key is not ported".into(),
            "JSR1031",
        );
    }
    key
}

fn native_crypto_algorithm(value: NativeValue) -> Option<runtime::JsString> {
    match value {
        NativeValue::Undefined | NativeValue::Null => None,
        NativeValue::String(name) => Some(name),
        other => runtime::throw_type_error_code(
            format!("The \"algorithm\" argument must be of type string. Received {}", native_value_inspect(other)),
            "ERR_INVALID_ARG_TYPE",
        ),
    }
}

fn native_crypto_sign_value(algorithm: NativeValue, data: NativeValue, key: NativeValue) -> NativeValue {
    let algorithm = native_crypto_algorithm(algorithm);
    let data = native_crypto_payload(data, "data");
    let key = native_crypto_one_shot_key(key);
    native_bytes_value(runtime::crypto_one_shot_sign(algorithm.as_ref(), &data, &key))
}

fn native_crypto_verify_value(
    algorithm: NativeValue,
    data: NativeValue,
    key: NativeValue,
    signature: NativeValue,
) -> NativeValue {
    let algorithm = native_crypto_algorithm(algorithm);
    let data = native_crypto_payload(data, "data");
    let key = native_crypto_one_shot_key(key);
    let signature = native_crypto_payload(signature, "signature");
    NativeValue::Boolean(runtime::crypto_one_shot_verify(algorithm.as_ref(), &data, &key, &signature))
}

fn native_crypto_random_fill_sync(buffer: NativeValue, offset: NativeValue, size: NativeValue) -> NativeValue {
    let Some(bytes) = native_value_bytes(&buffer) else {
        runtime::throw_type_error_code(
            "The \"buf\" argument must be an instance of ArrayBuffer or ArrayBufferView.".into(),
            "ERR_INVALID_ARG_TYPE",
        )
    };
    let length = runtime::bytes_len(&bytes);
    let offset = match offset {
        NativeValue::Undefined => 0.0,
        value => native_compare_number(&value),
    };
    match size {
        NativeValue::Undefined => {
            runtime::crypto_random_fill_rest(&bytes, offset);
        }
        value => {
            let size = native_compare_number(&value);
            let _ = length;
            runtime::crypto_random_fill_bytes(&bytes, offset, size);
        }
    }
    buffer
}

fn native_crypto_get_random_values(view: NativeValue) -> NativeValue {
    let Some(bytes) = native_value_bytes(&view) else {
        runtime::throw_error_code(
            "js-rust: crypto.getRandomValues over views other than Uint8Array is not ported".into(),
            "JSR1031",
        )
    };
    if runtime::bytes_len(&bytes) > 65536.0 {
        runtime::throw_error_code(
            "js-rust: crypto.getRandomValues quota errors are not ported".into(),
            "JSR1031",
        );
    }
    runtime::crypto_random_fill_rest(&bytes, 0.0);
    view
}

fn native_crypto_list(names: &[&str]) -> NativeValue {
    NativeValue::Array(runtime::array_new(
        names.iter().map(|name| NativeValue::String(runtime::string(name))).collect(),
    ))
}

fn native_crypto_get_ciphers() -> NativeValue {
    native_crypto_list(&NATIVE_CRYPTO_CIPHERS)
}

fn native_crypto_get_hashes() -> NativeValue {
    native_crypto_list(&NATIVE_CRYPTO_HASHES)
}

fn native_crypto_get_curves() -> NativeValue {
    native_crypto_list(&NATIVE_CRYPTO_CURVES)
}

fn native_crypto_refused(name: &str) -> ! {
    runtime::throw_error_code(format!("js-rust: crypto.{name} is not ported"), "JSR1031")
}

fn native_crypto_create_hmac(_algorithm: NativeValue, _key: NativeValue, _options: NativeValue) -> NativeValue {
    native_crypto_refused("createHmac (a standalone Hmac object)")
}

fn native_crypto_create_verify(_algorithm: NativeValue) -> NativeValue {
    native_crypto_refused("createVerify")
}

fn native_crypto_create_cipheriv(_a: NativeValue, _b: NativeValue, _c: NativeValue, _d: NativeValue) -> NativeValue {
    native_crypto_refused("createCipheriv")
}

fn native_crypto_create_decipheriv(_a: NativeValue, _b: NativeValue, _c: NativeValue, _d: NativeValue) -> NativeValue {
    native_crypto_refused("createDecipheriv")
}

fn native_crypto_create_ecdh(_curve: NativeValue) -> NativeValue {
    native_crypto_refused("createECDH")
}

fn native_crypto_create_diffie_hellman(_a: NativeValue, _b: NativeValue, _c: NativeValue, _d: NativeValue) -> NativeValue {
    native_crypto_refused("createDiffieHellman")
}

fn native_crypto_create_diffie_hellman_group(_name: NativeValue) -> NativeValue {
    native_crypto_refused("createDiffieHellmanGroup")
}

fn native_crypto_diffie_hellman(_options: NativeValue) -> NativeValue {
    native_crypto_refused("diffieHellman")
}

fn native_crypto_generate_key_pair(_kind: NativeValue, _options: NativeValue, _callback: NativeValue) -> NativeValue {
    native_crypto_refused("generateKeyPair")
}

fn native_crypto_generate_key_pair_sync(_kind: NativeValue, _options: NativeValue) -> NativeValue {
    native_crypto_refused("generateKeyPairSync")
}

fn native_crypto_create_public_key(_key: NativeValue) -> NativeValue {
    native_crypto_refused("createPublicKey")
}
