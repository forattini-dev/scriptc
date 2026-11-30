// `path.parse` / `path.win32.parse`: Node returns a fresh ordinary object
// with keys in `root, dir, base, ext, name` order.
fn native_path_parsed(parts: [runtime::JsString; 5]) -> NativeValue {
    let [root, dir, base, ext, name] = parts;
    let entries = [("root", root), ("dir", dir), ("base", base), ("ext", ext), ("name", name)]
        .into_iter()
        .map(|(key, value)| (runtime::string(key), NativeValue::String(value)))
        .collect();
    NativeValue::Object(runtime::Gc::new(NativeMap {
        null_prototype: false,
        symbol_properties: None,
        entries,
        hash_index: NativeHashIndex::default(),
    }))
}
fn native_path_posix_parse(path: &runtime::JsString) -> NativeValue {
    native_path_parsed(runtime::path_posix_parse(path))
}
fn native_path_win32_parse(path: &runtime::JsString) -> NativeValue {
    native_path_parsed(runtime::path_win32_parse(path))
}
fn native_path_selected_parse(win32: bool, path: &runtime::JsString) -> NativeValue {
    if win32 {
        native_path_win32_parse(path)
    } else {
        native_path_posix_parse(path)
    }
}
