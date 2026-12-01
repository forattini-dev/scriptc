pub struct MapData<K: HeapValue, V: HeapValue> {
    entries: Vec<Option<(K, V)>>,
    // Object maps keep symbol-keyed properties outside the string-key
    // enumeration table. Retaining the Rc symbol prevents allocator address
    // reuse from ever aliasing a dead key with a later Symbol.
    symbol_entries: Vec<(JsSymbol, V)>,
    view: Option<Rc<dyn MapView<K, V>>>,
    live: usize,
    iteration_depth: usize,
    // Dynamic objects reuse JsMap; this bit preserves Object.create(null).
    null_prototype: bool,
    module_namespace: bool,
    proxy_restricted: bool,
    prototype: Option<V>,
}

impl<K: HeapValue, V: HeapValue> Trace for MapData<K, V> {
    fn trace(&self, tracer: &mut Tracer<'_>) {
        if let Some(view) = &self.view { view.trace(tracer); }
        for (key, value) in self.entries.iter().flatten() {
            key.trace_value(tracer);
            value.trace_value(tracer);
        }
        for (key, value) in &self.symbol_entries {
            key.trace_value(tracer);
            value.trace_value(tracer);
        }
        if let Some(prototype) = &self.prototype {
            prototype.trace_value(tracer);
        }
    }
}

impl<K: HeapValue, V: HeapValue> ClearEdges for MapData<K, V> {
    fn clear_edges(&mut self) {
        self.entries.clear();
        self.symbol_entries.clear();
        self.view = None;
        self.prototype = None;
    }
}

pub type JsMap<K, V> = Gc<MapData<K, V>>;

pub fn map_new<K: HeapValue, V: HeapValue>() -> JsMap<K, V> {
    Gc::new(MapData {
        entries: Vec::new(),
        symbol_entries: Vec::new(),
        view: None,
        live: 0,
        iteration_depth: 0,
        null_prototype: false,
        module_namespace: false,
        proxy_restricted: false,
        prototype: None,
    })
}

pub fn map_mark_null_prototype<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) {
    if let Some(view) = map_view(map) { view.mark_null_prototype(); return; }
    map.with_mut(|data| data.null_prototype = true);
}

pub fn map_has_null_prototype<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) -> bool {
    if let Some(view) = map_view(map) { return view.has_null_prototype(); }
    map.with(|data| data.null_prototype)
}

/// Called only after a compiled namespace's export getters are installed.
/// Node 24 enumerates index keys numerically before UTF-16-sorted names;
/// map_string_entry_order supplies the index partition at each read.
pub fn map_mark_module_namespace<V: HeapValue>(map: &JsMap<JsString, V>) {
    map_mark_namespace_by(map, &|left, right| left.encode_utf16().cmp(right.encode_utf16()));
}

fn map_mark_namespace_by<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>, compare: MapKeyCompare<'_, K>) {
    if let Some(view) = map_view(map) { view.mark_namespace(compare); return; }
    map.with_mut(|data| {
        data.module_namespace = true;
        data.null_prototype = true;
        data.prototype = None;
        data.entries.retain(Option::is_some);
        data.entries.sort_by(|left, right| {
            let left = &left.as_ref().expect("js-rust: namespace export tombstone").0;
            let right = &right.as_ref().expect("js-rust: namespace export tombstone").0;
            compare(left, right)
        });
    });
}

pub fn map_is_module_namespace<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) -> bool {
    if let Some(view) = map_view(map) { return view.is_namespace(); }
    map.with(|data| data.module_namespace)
}

/// Tracks descriptor invariants that the native Proxy slice cannot yet enforce.
/// This mark follows aliases and projections; it is not an implementation of freeze.
pub fn map_mark_proxy_restricted<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) {
    if let Some(view) = map_view(map) { return view.mark_proxy_restricted(); }
    map.with_mut(|data| data.proxy_restricted = true);
}

pub fn map_is_proxy_restricted<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) -> bool {
    if let Some(view) = map_view(map) { return view.is_proxy_restricted(); }
    map.with(|data| data.proxy_restricted)
}

pub fn map_set_prototype<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>, prototype: V) {
    if map_is_module_namespace(map) {
        throw_type_error("[object Module] is not extensible".to_owned());
    }
    if let Some(view) = map_view(map) { view.set_prototype(prototype); return; }
    map.with_mut(|data| data.prototype = Some(prototype));
}

pub fn map_prototype<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) -> Option<V> {
    if let Some(view) = map_view(map) { return view.prototype(); }
    map.with(|data| data.prototype.clone())
}

pub fn map_symbol_get<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>, key: &JsSymbol) -> Option<V> {
    if let Some(view) = map_view(map) { return view.symbol_get(key); }
    map.with(|data| data.symbol_entries.iter().find(|(stored, _)| symbol_ptr_eq(stored, key)).map(|(_, value)| value.clone()))
}

pub fn map_symbol_has<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>, key: &JsSymbol) -> bool {
    if let Some(view) = map_view(map) { return view.symbol_has(key); }
    map.with(|data| data.symbol_entries.iter().any(|(stored, _)| symbol_ptr_eq(stored, key)))
}

/// Delete an ordinary owning symbol property without confusing equal descriptions.
pub fn map_symbol_delete<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>, key: &JsSymbol) {
    if map_view(map).is_some() {
        throw_error_code("js-rust JSR1031: symbol deletion through a projected map is not ported".into(), "JSR1031");
    }
    if map_is_module_namespace(map) {
        throw_type_error("Cannot modify module namespace".to_owned());
    }
    map.with_mut(|data| data.symbol_entries.retain(|(stored, _)| !symbol_ptr_eq(stored, key)));
}

/// Presence-only inspection must not read or convert projected values.
pub fn map_has_symbol_properties<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) -> bool {
    if let Some(view) = map_view(map) { return view.has_symbol_properties(); }
    map.with(|data| !data.symbol_entries.is_empty())
}

/// Snapshot symbol values in insertion order. Projected views must not invent
/// symbol values when their source cannot be enumerated through the view ABI.
pub fn map_symbol_entries<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) -> Vec<(JsSymbol, V)> {
    if let Some(view) = map_view(map) {
        if view.has_symbol_properties() {
            throw_error("js-rust: symbol enumeration through a projected map is not ported".into());
        }
        return Vec::new();
    }
    map.with(|data| data.symbol_entries.clone())
}

pub fn map_symbol_set<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>, key: JsSymbol, value: V) {
    if let Some(view) = map_view(map) { view.symbol_set(key, value); return; }
    if map_is_module_namespace(map) {
        throw_type_error("Cannot modify module namespace".to_owned());
    }
    map.with_mut(|data| {
        if let Some((_, stored)) = data.symbol_entries.iter_mut().find(|(stored, _)| symbol_ptr_eq(stored, &key)) {
            *stored = value;
        } else {
            data.symbol_entries.push((key, value));
        }
    });
}

pub fn map_set_by<K, V, F>(map: &JsMap<K, V>, key: K, value: V, equal: F)
where
    K: HeapValue,
    V: HeapValue,
    F: Fn(&K, &K) -> bool,
{
    if let Some(view) = map_view(map) { view.set(key, value, &equal); return; }
    if map_is_module_namespace(map) {
        throw_type_error("Cannot modify module namespace".to_owned());
    }
    map.with_mut(|data| {
        if let Some((_, stored)) = data
            .entries
            .iter_mut()
            .flatten()
            .find(|(stored, _)| equal(stored, &key))
        {
            *stored = value;
        } else {
            data.entries.push(Some((key, value)));
            data.live += 1;
        }
    });
}

pub fn map_get_by<K, V, F>(map: &JsMap<K, V>, key: &K, equal: F) -> Option<V>
where
    K: HeapValue,
    V: HeapValue,
    F: Fn(&K, &K) -> bool,
{
    if let Some(view) = map_view(map) { return view.get(key, &equal); }
    map.with(|data| {
        data.entries
            .iter()
            .flatten()
            .find(|(stored, _)| equal(stored, key))
            .map(|(_, value)| value.clone())
    })
}

pub fn map_has_by<K, V, F>(map: &JsMap<K, V>, key: &K, equal: F) -> bool
where
    K: HeapValue,
    V: HeapValue,
    F: Fn(&K, &K) -> bool,
{
    if let Some(view) = map_view(map) { return view.has(key, &equal); }
    map.with(|data| {
        data.entries
            .iter()
            .flatten()
            .any(|(stored, _)| equal(stored, key))
    })
}

pub fn map_delete_by<K, V, F>(map: &JsMap<K, V>, key: &K, equal: F) -> bool
where
    K: HeapValue,
    V: HeapValue,
    F: Fn(&K, &K) -> bool,
{
    if let Some(view) = map_view(map) { return view.delete(key, &equal); }
    if map_is_module_namespace(map) {
        return false;
    }
    map.with_mut(|data| {
        let Some(index) = data
            .entries
            .iter()
            .position(|entry| entry.as_ref().is_some_and(|(stored, _)| equal(stored, key)))
        else {
            return false;
        };
        data.entries[index] = None;
        data.live -= 1;
        if data.iteration_depth == 0 {
            data.entries.retain(Option::is_some);
        }
        true
    })
}

pub fn map_size<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) -> f64 {
    if let Some(view) = map_view(map) { return view.size(); }
    map.with(|data| data.live as f64)
}

pub fn map_clear<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) {
    if let Some(view) = map_view(map) { view.clear(); return; }
    if map_is_module_namespace(map) {
        throw_type_error("Cannot modify module namespace".to_owned());
    }
    map.with_mut(|data| {
        data.symbol_entries.clear();
        data.live = 0;
        if data.iteration_depth == 0 {
            data.entries.clear();
        } else {
            for entry in &mut data.entries {
                *entry = None;
            }
        }
    });
}

pub fn map_iter_count<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) -> f64 {
    if let Some(view) = map_view(map) { return view.iter_count(); }
    map.with(|data| data.entries.len() as f64)
}

#[track_caller]
pub fn map_iter_live<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>, index: f64) -> bool {
    if let Some(view) = map_view(map) { return view.iter_live(index); }
    let index = array_index(index, false, map.with(|data| data.entries.len()));
    map.with(|data| data.entries[index].is_some())
}

#[track_caller]
pub fn map_iter_key<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>, index: f64) -> K {
    if let Some(view) = map_view(map) { return view.iter_key(index); }
    let index = array_index(index, false, map.with(|data| data.entries.len()));
    map.with(|data| {
        data.entries[index]
            .as_ref()
            .expect("js-rust: map key read from a tombstone")
            .0
            .clone()
    })
}

#[track_caller]
pub fn map_iter_value<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>, index: f64) -> V {
    if let Some(view) = map_view(map) { return view.iter_value(index); }
    let index = array_index(index, false, map.with(|data| data.entries.len()));
    map.with(|data| {
        data.entries[index]
            .as_ref()
            .expect("js-rust: map value read from a tombstone")
            .1
            .clone()
    })
}

pub fn map_iter_enter<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) {
    if let Some(view) = map_view(map) { view.iter_enter(); return; }
    map.with_mut(|data| data.iteration_depth += 1);
}

pub fn map_iter_exit<K: HeapValue, V: HeapValue>(map: &JsMap<K, V>) {
    if let Some(view) = map_view(map) { view.iter_exit(); return; }
    map.with_mut(|data| {
        data.iteration_depth = data
            .iteration_depth
            .checked_sub(1)
            .expect("js-rust: unbalanced map iteration exit");
        if data.iteration_depth == 0 {
            data.entries.retain(Option::is_some);
        }
    });
}

fn js_property_index(key: &str) -> Option<u32> {
    if key.is_empty() || (key.len() > 1 && key.starts_with('0')) {
        return None;
    }
    let index = key.parse::<u32>().ok()?;
    (index != u32::MAX && index.to_string() == key).then_some(index)
}

fn map_string_entry_order<V: HeapValue>(data: &MapData<JsString, V>) -> Vec<usize> {
    let mut indexes = Vec::new();
    let mut names = Vec::new();
    for position in 0..data.entry_count() {
        let Some(key) = data.entry_key(position) else { continue };
        if let Some(index) = js_property_index(&key) {
            indexes.push((index, position));
        } else {
            names.push(position);
        }
    }
    indexes.sort_unstable_by_key(|(index, _)| *index);
    indexes
        .into_iter()
        .map(|(_, position)| position)
        .chain(names)
        .collect()
}

pub fn map_string_keys_js_order<V: HeapValue>(map: &JsMap<JsString, V>) -> JsArray<JsString> {
    array_new(map.with(|data| {
        map_string_entry_order(data)
            .into_iter()
            .map(|position| {
                data.entry_key(position).expect("js-rust: ordered map key points at a tombstone")
            })
            .collect()
    }))
}

pub fn map_string_entries_js_order<V: HeapValue>(
    map: &JsMap<JsString, V>,
) -> Vec<(JsString, V)> {
    map.with(|data| {
        map_string_entry_order(data)
            .into_iter()
            .map(|position| {
                (data.entry_key(position).expect("js-rust: ordered map entry points at a tombstone"), data.entry_value(position))
            })
            .collect()
    })
}

pub type JsSet<T> = JsMap<T, bool>;

pub fn set_new<T: HeapValue>() -> JsSet<T> {
    map_new()
}

pub fn set_from_array_by<T, N, F>(source: &JsArray<T>, normalize: N, equal: F) -> JsSet<T>
where
    T: ArrayElement + HeapValue,
    N: Fn(T) -> T,
    F: Fn(&T, &T) -> bool + Copy,
{
    let set = set_new();
    let values = source.with(|data| data.elements().into_owned());
    for value in values {
        map_set_by(&set, normalize(value), true, equal);
    }
    set
}

pub fn set_add_by<T, F>(set: &JsSet<T>, value: T, equal: F)
where
    T: HeapValue,
    F: Fn(&T, &T) -> bool,
{
    map_set_by(set, value, true, equal);
}

pub fn set_has_by<T, F>(set: &JsSet<T>, value: &T, equal: F) -> bool
where
    T: HeapValue,
    F: Fn(&T, &T) -> bool,
{
    map_has_by(set, value, equal)
}

pub fn set_delete_by<T, F>(set: &JsSet<T>, value: &T, equal: F) -> bool
where
    T: HeapValue,
    F: Fn(&T, &T) -> bool,
{
    map_delete_by(set, value, equal)
}

pub fn set_to_array<T: ArrayElement + HeapValue>(set: &JsSet<T>) -> JsArray<T> {
    let values = set.with(|data| {
        (0..data.entry_count()).filter_map(|index| data.entry_key(index))
            .collect()
    });
    array_new(values)
}

/// Immediately consume the built-in key iterator without exposing its lifetime.
pub fn map_keys_to_array<K: ArrayElement + HeapValue, V: HeapValue>(map: &JsMap<K, V>) -> JsArray<K> {
    let count = map_iter_count(map) as usize;
    array_new((0..count).filter_map(|index| {
        let index = index as f64;
        map_iter_live(map, index).then(|| map_iter_key(map, index))
    }).collect())
}
