// One-shot `crypto.sign(algorithm, data, key)` / `crypto.verify(...)` for the
// key types the native runtime implements: Ed25519 (algorithm null) and
// RSA PKCS#1 v1.5 with SHA-256. Keys are PEM strings: PKCS#8 / PKCS#1 private
// keys, or SPKI public keys for verification.

enum CryptoOneShotKey {
    Ed25519Private(ring::signature::Ed25519KeyPair),
    Ed25519Public(Vec<u8>),
    RsaPrivate(ring::signature::RsaKeyPair),
    RsaPublic(Vec<u8>),
}

const CRYPTO_OID_ED25519: &str = "1.3.101.112";
const CRYPTO_OID_RSA: &str = "1.2.840.113549.1.1.1";

fn crypto_one_shot_key(key: &JsString) -> CryptoOneShotKey {
    let text = key.to_utf8_lossy();
    if text.contains("-----BEGIN PUBLIC KEY-----") {
        let (_, document) = pkcs8::Document::from_pem(text).unwrap_or_else(|_| crypto_sign_invalid_key());
        use x509_parser::prelude::FromDer;
        let (_, info) = x509_parser::x509::SubjectPublicKeyInfo::from_der(document.as_bytes())
            .unwrap_or_else(|_| crypto_sign_invalid_key());
        let oid = info.algorithm.algorithm.to_id_string();
        let bytes = info.subject_public_key.data.to_vec();
        return match oid.as_str() {
            CRYPTO_OID_ED25519 => CryptoOneShotKey::Ed25519Public(bytes),
            CRYPTO_OID_RSA => CryptoOneShotKey::RsaPublic(bytes),
            _ => crypto_one_shot_unported("this public key type"),
        };
    }
    let (label, document) =
        pkcs8::SecretDocument::from_pem(text).unwrap_or_else(|_| crypto_sign_invalid_key());
    match label {
        "PRIVATE KEY" => {
            if let Ok(pair) = ring::signature::Ed25519KeyPair::from_pkcs8_maybe_unchecked(document.as_bytes()) {
                return CryptoOneShotKey::Ed25519Private(pair);
            }
            CryptoOneShotKey::RsaPrivate(
                ring::signature::RsaKeyPair::from_pkcs8(document.as_bytes())
                    .unwrap_or_else(|_| crypto_one_shot_unported("this private key type")),
            )
        }
        "RSA PRIVATE KEY" => CryptoOneShotKey::RsaPrivate(
            ring::signature::RsaKeyPair::from_der(document.as_bytes())
                .unwrap_or_else(|_| crypto_sign_invalid_key()),
        ),
        _ => crypto_one_shot_unported("this key encoding"),
    }
}

fn crypto_one_shot_unported(what: &str) -> ! {
    throw_error_code(
        format!("js-rust: crypto.sign/verify with {what} is not ported"),
        "JSR1031",
    )
}

/// `algorithm`: `None` for null/undefined, else the digest name.
fn crypto_one_shot_rsa_algorithm(algorithm: Option<&JsString>) {
    match algorithm.map(|value| value.to_utf8_lossy().to_ascii_lowercase()) {
        Some(name) if matches!(name.as_str(), "sha256" | "rsa-sha256" | "sha-256") => {}
        _ => crypto_one_shot_unported("this RSA digest"),
    }
}

pub fn crypto_one_shot_sign(algorithm: Option<&JsString>, data: &[u8], key: &JsString) -> JsBytes<u8> {
    let signature = match crypto_one_shot_key(key) {
        CryptoOneShotKey::Ed25519Private(pair) => {
            if algorithm.is_some() {
                crypto_one_shot_unported("an explicit Ed25519 digest");
            }
            pair.sign(data).as_ref().to_vec()
        }
        CryptoOneShotKey::RsaPrivate(pair) => {
            crypto_one_shot_rsa_algorithm(algorithm);
            let mut signature = vec![0; pair.public().modulus_len()];
            pair.sign(
                &ring::signature::RSA_PKCS1_SHA256,
                &ring::rand::SystemRandom::new(),
                data,
                &mut signature,
            )
            .unwrap_or_else(|_| throw_error("RSA signing failed".into()));
            signature
        }
        CryptoOneShotKey::Ed25519Public(_) | CryptoOneShotKey::RsaPublic(_) => throw_error_code(
            "error:1E08010C:DECODER routines::unsupported".into(),
            "ERR_OSSL_UNSUPPORTED",
        ),
    };
    let result = bytes_from_vec(signature);
    result.with_mut(|data| data.buffer = true);
    result
}

pub fn crypto_one_shot_verify(
    algorithm: Option<&JsString>,
    data: &[u8],
    key: &JsString,
    signature: &[u8],
) -> bool {
    use ring::signature::KeyPair;
    let (scheme, public): (&dyn ring::signature::VerificationAlgorithm, Vec<u8>) = match crypto_one_shot_key(key) {
        CryptoOneShotKey::Ed25519Private(pair) => {
            if algorithm.is_some() {
                crypto_one_shot_unported("an explicit Ed25519 digest");
            }
            (&ring::signature::ED25519, pair.public_key().as_ref().to_vec())
        }
        CryptoOneShotKey::Ed25519Public(bytes) => {
            if algorithm.is_some() {
                crypto_one_shot_unported("an explicit Ed25519 digest");
            }
            (&ring::signature::ED25519, bytes)
        }
        CryptoOneShotKey::RsaPrivate(pair) => {
            crypto_one_shot_rsa_algorithm(algorithm);
            (&ring::signature::RSA_PKCS1_2048_8192_SHA256, pair.public().as_ref().to_vec())
        }
        CryptoOneShotKey::RsaPublic(bytes) => {
            crypto_one_shot_rsa_algorithm(algorithm);
            (&ring::signature::RSA_PKCS1_2048_8192_SHA256, bytes)
        }
    };
    ring::signature::UnparsedPublicKey::new(scheme, public)
        .verify(data, signature)
        .is_ok()
}

pub fn crypto_one_shot_payload(data: &JsBytes<u8>) -> Vec<u8> {
    bytes_u8_values(data)
}
