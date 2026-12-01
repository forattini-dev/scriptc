fn native_sqlite_option(options: &NativeValue, key: &str) -> NativeValue {
    if matches!(options, NativeValue::Undefined) {
        NativeValue::Undefined
    } else {
        native_value_get(options.clone(), runtime::string(key))
    }
}
fn native_sqlite_option_bool(options: &NativeValue, key: &str, default: bool) -> bool {
    match native_sqlite_option(options, key) {
        NativeValue::Undefined => default,
        NativeValue::Boolean(value) => value,
        _ => runtime::throw_type_error(format!("node:sqlite option {key} must be boolean")),
    }
}
fn native_node_sqlite_open(filename: runtime::JsString, options: NativeValue) -> f64 {
    let read_only = native_sqlite_option_bool(&options, "readOnly", false);
    if !native_sqlite_option_bool(&options, "open", true) {
        runtime::throw_error_code("node:sqlite open:false is not ported yet".into(), "JSR1031");
    }
    let id = runtime::sqlite_open(filename.as_ref(), if read_only { 1.0 } else { 6.0 });
    match native_sqlite_option(&options, "timeout") {
        NativeValue::Undefined => {}
        NativeValue::Number(timeout) if timeout.is_finite() && timeout >= 0.0 => {
            runtime::sqlite_exec(id, &format!("PRAGMA busy_timeout = {}", timeout.trunc()));
        }
        _ => runtime::throw_type_error("node:sqlite option timeout must be a nonnegative number".into()),
    }
    if native_sqlite_option_bool(&options, "enableForeignKeyConstraints", true) {
        runtime::sqlite_exec(id, "PRAGMA foreign_keys = ON");
    }
    id
}
fn native_sqlite_parameter(value: NativeValue) -> runtime::SqliteValue {
    match value {
        NativeValue::Undefined | NativeValue::Null => runtime::SqliteValue::Null,
        NativeValue::Boolean(value) => runtime::SqliteValue::Integer(i64::from(value)),
        NativeValue::Number(value) if value.fract() == 0.0 && value >= i64::MIN as f64 && value <= i64::MAX as f64 => runtime::SqliteValue::Integer(value as i64),
        NativeValue::Number(value) => runtime::SqliteValue::Real(value),
        NativeValue::BigInt(value) => runtime::bigint_to_i64(&value).map(runtime::SqliteValue::Integer).unwrap_or_else(|| runtime::throw_range_error("SQLite bigint is outside the signed 64-bit range".into())),
        NativeValue::String(value) => runtime::SqliteValue::Text(value.to_utf8_lossy().to_owned()),
        NativeValue::ArrayBuffer(value) => runtime::SqliteValue::Blob(runtime::bytes_with_read_slice(&value, |slice| slice.unwrap_or(&[]).to_vec())),
        _ => runtime::throw_type_error("Unsupported SQLite parameter type".into()),
    }
}
fn native_sqlite_parameters(values: runtime::JsArray<NativeValue>) -> runtime::SqliteParams {
    let entries = runtime::array_values(&values);
    if entries.len() == 1 && matches!(entries[0], NativeValue::Object(_) | NativeValue::Record(..)) {
        let object = entries[0].clone();
        return runtime::SqliteParams::Named(native_value_own_keys(&object).into_iter().map(|key| {
            let value = native_value_get(object.clone(), key.clone());
            (key.to_utf8_lossy().to_owned(), native_sqlite_parameter(value))
        }).collect());
    }
    runtime::SqliteParams::Positional(entries.into_iter().map(native_sqlite_parameter).collect())
}
fn native_sqlite_result_value(value: runtime::SqliteValue, safe: bool) -> NativeValue {
    match value {
        runtime::SqliteValue::Null => NativeValue::Null,
        runtime::SqliteValue::Integer(value) if safe => NativeValue::BigInt(runtime::bigint_from_i64(value)),
        runtime::SqliteValue::Integer(value) => NativeValue::Number(value as f64),
        runtime::SqliteValue::Real(value) => NativeValue::Number(value),
        runtime::SqliteValue::Text(value) => NativeValue::String(runtime::string(&value)),
        runtime::SqliteValue::Blob(value) => NativeValue::ArrayBuffer(runtime::ffi_bytes_copy_in(&value)),
    }
}
fn native_sqlite_rows(statement: f64, arguments: runtime::JsArray<NativeValue>, limit: usize) -> NativeValue {
    let params = native_sqlite_parameters(arguments);
    let (columns, rows, safe, arrays) = runtime::sqlite_statement_rows(statement, &params, limit);
    let rows = rows.into_iter().map(|row| {
        if arrays {
            NativeValue::Array(runtime::array_new(row.into_iter().map(|value| native_sqlite_result_value(value, safe)).collect()))
        } else {
            NativeValue::Object(runtime::Gc::new(NativeMap { null_prototype: false, symbol_properties: None, entries: columns.iter().cloned().zip(row).map(|(name, value)| (runtime::string(&name), native_sqlite_result_value(value, safe))).collect(), hash_index: NativeHashIndex::default() }))
        }
    }).collect::<Vec<_>>();
    if limit == 1 { rows.into_iter().next().unwrap_or(NativeValue::Undefined) } else { NativeValue::Array(runtime::array_new(rows)) }
}
fn native_sqlite_run(statement: f64, arguments: runtime::JsArray<NativeValue>) -> NativeValue {
    let (changes, rowid) = runtime::sqlite_statement_run(statement, &native_sqlite_parameters(arguments));
    NativeValue::Object(runtime::Gc::new(NativeMap { null_prototype: false, symbol_properties: None, entries: vec![(runtime::string("changes"), NativeValue::Number(changes)), (runtime::string("lastInsertRowid"), NativeValue::Number(rowid as f64))], hash_index: NativeHashIndex::default() }))
}

// better-sqlite3 (a C++ addon) provided natively on the runtime's SQLite
// (maintainer decision 2026-11-28). Values are `SqliteMethod(owner, id)`:
// id 0 is the Database constructor; 1-5 database methods and 10-12 statement
// methods own a numeric handle; 20 is a `transaction(fn)` wrapper owning
// `[database, fn]`; 99 names a documented member that is not ported.
thread_local! {
    static NATIVE_BETTER_SQLITE: std::cell::RefCell<Vec<(f64, NativeValue, u32)>> = const { std::cell::RefCell::new(Vec::new()) };
}

fn native_better_sqlite_entry(id: f64) -> (NativeValue, u32) {
    NATIVE_BETTER_SQLITE.with(|table| {
        table
            .borrow()
            .iter()
            .find(|(handle, _, _)| *handle == id)
            .map(|(_, object, depth)| (object.clone(), *depth))
            .unwrap_or_else(|| runtime::throw_type_error("The database connection is not open".into()))
    })
}

fn native_better_sqlite_set_depth(id: f64, depth: u32) {
    NATIVE_BETTER_SQLITE.with(|table| {
        if let Some(entry) = table.borrow_mut().iter_mut().find(|(handle, _, _)| *handle == id) {
            entry.2 = depth;
            if let NativeValue::Object(object) = &entry.1 {
                object.with_mut(|data| native_record_define(&mut data.entries, runtime::string("inTransaction"), NativeValue::Boolean(depth > 0)));
            }
        }
    })
}

fn native_better_sqlite_object(entries: Vec<(&str, NativeValue)>) -> NativeValue {
    NativeValue::Object(runtime::Gc::new(NativeMap {
        null_prototype: false,
        symbol_properties: None,
        entries: entries.into_iter().map(|(key, value)| (runtime::string(key), value)).collect(),
        hash_index: NativeHashIndex::default(),
    }))
}

fn native_better_sqlite_unported(name: &str) -> NativeValue {
    NativeValue::SqliteMethod(Box::new(NativeValue::String(runtime::string(name))), 99)
}

fn native_better_sqlite_open(args: Vec<NativeValue>) -> NativeValue {
    let filename = match args.first() {
        None | Some(NativeValue::Undefined) => String::new(),
        Some(NativeValue::String(name)) => name.to_utf8_lossy().to_owned(),
        Some(_) => runtime::throw_type_error("Expected first argument to be a string".into()),
    };
    let options = args.get(1).cloned().unwrap_or(NativeValue::Undefined);
    let readonly = native_sqlite_option_bool(&options, "readonly", false);
    let must_exist = native_sqlite_option_bool(&options, "fileMustExist", false);
    // SQLITE_OPEN flags in the runtime's encoding: 1 read-only, 2 read-write, 4 create.
    let flags = if readonly { 1.0 } else if must_exist { 2.0 } else { 6.0 };
    let id = runtime::sqlite_open(&filename, flags);
    let memory = filename.is_empty() || filename == ":memory:";
    let handle = NativeValue::Number(id);
    let method = |slot: u8| NativeValue::SqliteMethod(Box::new(handle.clone()), slot);
    let mut entries = vec![
        ("name", NativeValue::String(runtime::string(&filename))),
        ("open", NativeValue::Boolean(true)),
        ("inTransaction", NativeValue::Boolean(false)),
        ("readonly", NativeValue::Boolean(readonly)),
        ("memory", NativeValue::Boolean(memory)),
        ("prepare", method(1)),
        ("exec", method(2)),
        ("pragma", method(3)),
        ("transaction", method(4)),
        ("close", method(5)),
    ];
    for name in ["function", "aggregate", "table", "loadExtension", "backup", "serialize", "defaultSafeIntegers", "unsafeMode"] {
        entries.push((name, native_better_sqlite_unported(&format!("Database.prototype.{name}"))));
    }
    let database = native_better_sqlite_object(entries);
    NATIVE_BETTER_SQLITE.with(|table| table.borrow_mut().push((id, database.clone(), 0)));
    database
}

// better-sqlite3 binds numbers, strings, bigints, buffers and null only.
fn native_better_sqlite_check_parameter(value: &NativeValue) {
    if matches!(value, NativeValue::Boolean(_)) {
        runtime::throw_type_error("SQLite3 can only bind numbers, strings, bigints, buffers, and null".into());
    }
}

fn native_better_sqlite_params(args: &[NativeValue]) -> runtime::SqliteParams {
    for arg in args {
        if matches!(arg, NativeValue::Object(_) | NativeValue::Record(..)) {
            for key in native_value_own_keys(arg) {
                native_better_sqlite_check_parameter(&native_value_get(arg.clone(), key));
            }
        } else {
            native_better_sqlite_check_parameter(arg);
        }
    }
    let bytes = args.iter().map(|arg| match native_value_bytes(arg) {
        Some(bytes) => NativeValue::ArrayBuffer(bytes),
        None => arg.clone(),
    }).collect::<Vec<_>>();
    native_sqlite_parameters(runtime::array_new(bytes))
}

fn native_better_sqlite_value(value: runtime::SqliteValue) -> NativeValue {
    match value {
        // Blobs are Buffers in better-sqlite3.
        runtime::SqliteValue::Blob(bytes) => native_bytes_value(runtime::buffer_from_bytes(&runtime::ffi_bytes_copy_in(&bytes))),
        value => native_sqlite_result_value(value, false),
    }
}

fn native_better_sqlite_rows(statement: f64, args: &[NativeValue], limit: usize) -> Vec<NativeValue> {
    let params = native_better_sqlite_params(args);
    let (columns, rows, _, _) = runtime::sqlite_statement_rows(statement, &params, limit);
    rows.into_iter().map(|row| NativeValue::Object(runtime::Gc::new(NativeMap {
        null_prototype: false,
        symbol_properties: None,
        entries: columns.iter().cloned().zip(row).map(|(name, value)| (runtime::string(&name), native_better_sqlite_value(value))).collect(),
        hash_index: NativeHashIndex::default(),
    }))).collect()
}

fn native_better_sqlite_handle(owner: &NativeValue) -> f64 {
    match owner {
        NativeValue::Number(id) => *id,
        _ => runtime::throw_type_error("Illegal invocation".into()),
    }
}

fn native_better_sqlite_string(args: &[NativeValue], what: &str) -> String {
    match args.first() {
        Some(NativeValue::String(text)) => text.to_utf8_lossy().to_owned(),
        _ => runtime::throw_type_error(format!("Expected first argument to be a string{what}")),
    }
}

fn native_better_sqlite_call(owner: NativeValue, method: u8, args: Vec<NativeValue>) -> NativeValue {
    match method {
        0 => native_better_sqlite_open(args),
        1 => {
            let id = native_better_sqlite_handle(&owner);
            native_better_sqlite_entry(id);
            let sql = native_better_sqlite_string(&args, "");
            let statement = runtime::sqlite_statement_prepare(id, &sql);
            let reader = !runtime::sqlite_columns(id, &sql).is_empty();
            let handle = NativeValue::Number(statement);
            let method = |slot: u8| NativeValue::SqliteMethod(Box::new(handle.clone()), slot);
            let mut entries = vec![
                ("source", NativeValue::String(runtime::string(&sql))),
                ("reader", NativeValue::Boolean(reader)),
                ("run", method(10)),
                ("get", method(11)),
                ("all", method(12)),
            ];
            for name in ["pluck", "expand", "raw", "columns", "bind", "safeIntegers", "iterate"] {
                entries.push((name, native_better_sqlite_unported(&format!("Statement.prototype.{name}"))));
            }
            native_better_sqlite_object(entries)
        }
        2 => {
            let id = native_better_sqlite_handle(&owner);
            let (database, _) = native_better_sqlite_entry(id);
            runtime::sqlite_exec(id, &native_better_sqlite_string(&args, ""));
            database
        }
        3 => {
            let id = native_better_sqlite_handle(&owner);
            native_better_sqlite_entry(id);
            let source = native_better_sqlite_string(&args, "");
            let simple = native_sqlite_option_bool(&args.get(1).cloned().unwrap_or(NativeValue::Undefined), "simple", false);
            let statement = runtime::sqlite_statement_prepare(id, &format!("PRAGMA {source}"));
            let rows = native_better_sqlite_rows(statement, &[], usize::MAX);
            if simple {
                rows.into_iter()
                    .next()
                    .and_then(|row| native_value_own_keys(&row).into_iter().next().map(|key| native_value_get(row.clone(), key)))
                    .unwrap_or(NativeValue::Undefined)
            } else {
                NativeValue::Array(runtime::array_new(rows))
            }
        }
        4 => {
            let id = native_better_sqlite_handle(&owner);
            native_better_sqlite_entry(id);
            let callback = args.first().cloned().unwrap_or(NativeValue::Undefined);
            if !native_value_is_function(&callback) {
                runtime::throw_type_error("Expected first argument to be a function".into());
            }
            NativeValue::SqliteMethod(Box::new(NativeValue::Array(runtime::array_new(vec![NativeValue::Number(id), callback]))), 20)
        }
        5 => {
            let id = native_better_sqlite_handle(&owner);
            let (database, _) = native_better_sqlite_entry(id);
            runtime::sqlite_close(id);
            if let NativeValue::Object(object) = &database {
                object.with_mut(|data| native_record_define(&mut data.entries, runtime::string("open"), NativeValue::Boolean(false)));
            }
            NATIVE_BETTER_SQLITE.with(|table| table.borrow_mut().retain(|(handle, _, _)| *handle != id));
            database
        }
        10 => {
            let statement = native_better_sqlite_handle(&owner);
            let (changes, rowid) = runtime::sqlite_statement_run(statement, &native_better_sqlite_params(&args));
            native_better_sqlite_object(vec![
                ("changes", NativeValue::Number(changes)),
                ("lastInsertRowid", NativeValue::Number(rowid as f64)),
            ])
        }
        11 => native_better_sqlite_rows(native_better_sqlite_handle(&owner), &args, 1)
            .into_iter()
            .next()
            .unwrap_or(NativeValue::Undefined),
        12 => NativeValue::Array(runtime::array_new(native_better_sqlite_rows(native_better_sqlite_handle(&owner), &args, usize::MAX))),
        20 => {
            let NativeValue::Array(parts) = owner else { unreachable!("transaction wrapper owner") };
            let parts = runtime::array_values(&parts);
            let id = native_better_sqlite_handle(&parts[0]);
            let callback = parts[1].clone();
            let (_, depth) = native_better_sqlite_entry(id);
            let savepoint = format!("\"_bs3. {depth}\"");
            runtime::sqlite_exec(id, &if depth == 0 { "BEGIN".to_owned() } else { format!("SAVEPOINT {savepoint}") });
            native_better_sqlite_set_depth(id, depth + 1);
            let outcome = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
                native_value_call(callback, args, "transaction function")
            }));
            match outcome {
                Ok(value) => {
                    runtime::sqlite_exec(id, &if depth == 0 { "COMMIT".to_owned() } else { format!("RELEASE {savepoint}") });
                    native_better_sqlite_set_depth(id, depth);
                    value
                }
                Err(payload) => {
                    let rollback = if depth == 0 {
                        "ROLLBACK".to_owned()
                    } else {
                        format!("ROLLBACK TO {savepoint}; RELEASE {savepoint}")
                    };
                    runtime::sqlite_exec(id, &rollback);
                    native_better_sqlite_set_depth(id, depth);
                    std::panic::resume_unwind(payload)
                }
            }
        }
        _ => {
            let name = match owner {
                NativeValue::String(name) => name.to_utf8_lossy().to_owned(),
                _ => "member".to_owned(),
            };
            runtime::throw_error_code(format!("js-rust: better-sqlite3 {name} is not ported"), "JSR1031")
        }
    }
}
