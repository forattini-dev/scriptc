use super::*;

pub(super) fn apis() -> Vec<Api> {
    let mut entries = vec![
        // ssh2 reads `createInflate()._handle.constructor` (Node's internal
        // zlib binding) at load time and drives the handle directly.
        Api::native(
            "zlib",
            "createInflate",
            Lowering::Direct,
            vec![Builtin {
                ir: "zlib.createInflate",
                args: vec![Type::Dyn],
                result: Type::Dyn,
                implementation: Implementation::NativeHelper("native_zlib_create_inflate"),
            }],
            "An Inflate object whose `_handle` is Node's zlib binding handle (init/writeSync/reset/close); stream methods throw JSR1031",
            &["tests/corpus/rust-native-zlib-handle/main.cjs"],
        ),
        Api::native(
            "zlib",
            "createInflateRaw",
            Lowering::Direct,
            vec![Builtin {
                ir: "zlib.createInflateRaw",
                args: vec![Type::Dyn],
                result: Type::Dyn,
                implementation: Implementation::NativeHelper("native_zlib_create_inflate_raw"),
            }],
            "An InflateRaw object whose `_handle` is Node's zlib binding handle in INFLATERAW mode; options and stream methods throw JSR1031",
            &["tests/corpus/rust-native-zlib-handle/raw.cjs"],
        ),
        Api::native(
            "zlib",
            "createDeflateRaw",
            Lowering::Direct,
            vec![Builtin {
                ir: "zlib.createDeflateRaw",
                args: vec![Type::Dyn],
                result: Type::Dyn,
                implementation: Implementation::NativeHelper("native_zlib_create_deflate_raw"),
            }],
            "A DeflateRaw object whose `_handle` is Node's zlib binding handle in DEFLATERAW mode; options and stream methods throw JSR1031",
            &["tests/corpus/rust-native-zlib-handle/raw.cjs"],
        ),
        Api::native(
            "zlib",
            "createDeflate",
            Lowering::Direct,
            vec![Builtin {
                ir: "zlib.createDeflate",
                args: vec![Type::Dyn],
                result: Type::Dyn,
                implementation: Implementation::NativeHelper("native_zlib_create_deflate"),
            }],
            "A Deflate object whose `_handle` is Node's zlib binding handle (init/writeSync/reset/close); stream methods throw JSR1031",
            &["tests/corpus/rust-native-zlib-handle/main.cjs"],
        ),
        Api::native(
            "zlib",
            "gzipSync",
            Lowering::Zlib,
            vec![call!(
                "zlib.gzipSync",
                [Type::bytes()],
                Type::bytes(),
                "zlib_gzip_sync"
            )],
            "One Uint8Array or Buffer input; options and other overloads are refused",
            &["tests/corpus/rust-native-zlib/gzip.ts"],
        ),
        Api::native(
            "zlib",
            "gunzipSync",
            Lowering::Zlib,
            vec![call!(
                "zlib.gunzipSync",
                [Type::bytes()],
                Type::bytes(),
                "zlib_gunzip_sync"
            )],
            "One Uint8Array or Buffer input; options and other overloads are refused",
            &["tests/corpus/rust-native-zlib/gzip.ts"],
        ),
        Api::native(
            "zlib",
            "inflateSync",
            Lowering::Zlib,
            vec![call!(
                "zlib.inflateSync",
                [Type::bytes()],
                Type::bytes(),
                "zlib_inflate_sync"
            )],
            "One Uint8Array or Buffer input; options and other overloads are refused",
            &["tests/corpus/rust-native-zlib/values.ts"],
        ),
        Api::native(
            "zlib",
            "deflateSync",
            Lowering::Zlib,
            vec![
                call!(
                    "zlib.deflateSync",
                    [Type::bytes()],
                    Type::bytes(),
                    "zlib_deflate_sync"
                ),
                call!(
                    "zlib.deflateSyncLevel",
                    [Type::bytes(), Type::F64],
                    Type::bytes(),
                    "zlib_deflate_sync_level"
                ),
            ],
            "One Uint8Array or Buffer input, with an optional literal level from -1 through 9; other options and overloads are refused",
            &["tests/corpus/rust-native-zlib/values.ts"],
        ),
    ];
    // Streaming gzip, brotli and zstd codecs are not ported. undici's fetch
    // builds them only when a response is compressed, so the module loads and
    // the constructor throws JSR1031 when reached.
    entries.extend(
        [
            (
                "createGzip",
                "zlib.createGzipRefused",
                "native_zlib_gzip_refused",
            ),
            (
                "createGunzip",
                "zlib.createGunzipRefused",
                "native_zlib_gunzip_refused",
            ),
            (
                "createUnzip",
                "zlib.createUnzipRefused",
                "native_zlib_unzip_refused",
            ),
            (
                "createBrotliCompress",
                "zlib.createBrotliCompressRefused",
                "native_zlib_brotli_compress_refused",
            ),
            (
                "createBrotliDecompress",
                "zlib.createBrotliDecompressRefused",
                "native_zlib_brotli_decompress_refused",
            ),
            (
                "createZstdCompress",
                "zlib.createZstdCompressRefused",
                "native_zlib_zstd_compress_refused",
            ),
            (
                "createZstdDecompress",
                "zlib.createZstdDecompressRefused",
                "native_zlib_zstd_decompress_refused",
            ),
        ]
        .into_iter()
        .map(|(member, ir, helper)| {
            Api::native(
                "zlib",
                member,
                Lowering::Direct,
                vec![Builtin {
                    ir,
                    args: vec![Type::Dyn],
                    result: Type::Dyn,
                    implementation: Implementation::NativeHelper(helper),
                }],
                "Explicit refusal: streaming gzip/brotli/zstd codecs throw JSR1031",
                &["tests/corpus/rust-native-zlib-stream-refusals/main.cjs"],
            )
        }),
    );
    entries
}
