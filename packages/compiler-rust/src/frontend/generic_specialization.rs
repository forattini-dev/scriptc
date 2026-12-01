//! Closed-world specialization of generic TypeScript functions.
//!
//! Type parameters lower as owning dynamic values. A generic factory whose
//! closures keep caller containers (raffel's `createRegistrationService<TChannel,
//! ...>` pushes into the caller's `TTcpHandler[]`) then exposes `Array<Dyn>`
//! slots the caller's `Array<Record>` cannot share without copying. When the
//! whole program instantiates a type parameter with one type argument, and the
//! function is only ever called directly, the parameter lowers as that type.
use super::*;
use source_frontend::prelude::SymbolId;

fn collect(node: Node, calls: &mut Vec<Node>, identifiers: &mut Vec<Node>) {
    match node.kind() {
        SyntaxKind::CallExpression => calls.push(node),
        SyntaxKind::Identifier => identifiers.push(node),
        _ => {}
    }
    node.for_each_child(&mut |child| {
        collect(child, calls, identifiers);
        false
    });
}

impl Lowerer<'_> {
    pub(super) fn plan_generic_specializations(&mut self, files: &[Node]) {
        let mut calls = Vec::new();
        let mut identifiers = Vec::new();
        for file in files {
            if !parameter_abi::is_javascript(*file) {
                collect(*file, &mut calls, &mut identifiers);
            }
        }
        // Type parameter -> its single instantiation (None once two differ).
        let mut instantiations: HashMap<TypeId, Option<TypeId>> = HashMap::new();
        // Generic function declarations reached by a direct call, keyed by
        // their symbol, with the call callee identifiers that reached them.
        let mut generic_functions: HashMap<u32, Vec<TypeId>> = HashMap::new();
        let mut callees = HashSet::new();
        for call in calls {
            let callee = call.expression();
            if callee.kind() != SyntaxKind::Identifier {
                continue;
            }
            let resolved = self.checker.get_resolved_signature_exported(call);
            if resolved.0 == 0 {
                continue;
            }
            let signature = self.checker.sig(resolved);
            let (target, mapper) = (signature.target, signature.mapper);
            if target.0 == 0 || mapper.0 == 0 {
                continue;
            }
            let generic = self.checker.sig(target);
            let declaration = generic.declaration;
            let parameters = generic.type_parameters.clone();
            if parameters.is_empty()
                || declaration.is_nil()
                || declaration.kind() != SyntaxKind::FunctionDeclaration
                || declaration.name().is_nil()
                || parameter_abi::is_javascript(declaration)
            {
                continue;
            }
            let symbol = self.symbol(declaration.name());
            if symbol == 0 || self.symbol(callee) != symbol {
                continue;
            }
            callees.insert(callee);
            generic_functions
                .entry(symbol)
                .or_insert_with(|| parameters.clone());
            for parameter in parameters {
                let argument = self.checker.instantiate_type(parameter, mapper);
                let usable = argument != parameter
                    && !self
                        .checker
                        .ty(argument)
                        .flags
                        .intersects(TypeFlags::ANY | TypeFlags::UNKNOWN | TypeFlags::NEVER);
                let entry = instantiations.entry(parameter).or_insert(Some(argument));
                if !usable || *entry != Some(argument) {
                    *entry = None;
                }
            }
        }
        if generic_functions.is_empty() {
            return;
        }
        // A generic function used as a value can be called with any
        // instantiation; keep its parameters erased.
        let mut escaping = HashSet::new();
        for identifier in identifiers {
            if callees.contains(&identifier) {
                continue;
            }
            let parent = identifier.parent();
            if (parent.kind() == SyntaxKind::FunctionDeclaration && parent.name() == identifier)
                || matches!(
                    parent.kind(),
                    SyntaxKind::ImportSpecifier
                        | SyntaxKind::ExportSpecifier
                        | SyntaxKind::ImportClause
                        | SyntaxKind::TypeQuery
                )
            {
                continue;
            }
            let symbol = self.symbol(identifier);
            if generic_functions.contains_key(&symbol) {
                escaping.insert(symbol);
            }
        }
        let trace = std::env::var("SCRIPTC_TRACE_PHASES").is_ok_and(|value| value == "1");
        for (symbol, parameters) in generic_functions {
            if escaping.contains(&symbol) {
                continue;
            }
            for parameter in parameters {
                if let Some(Some(argument)) = instantiations.get(&parameter) {
                    self.generic_specializations.insert(parameter, *argument);
                }
            }
            if trace {
                eprintln!(
                    "scriptc: generic specialization: {}",
                    self.checker.sym(SymbolId(symbol)).name
                );
            }
        }
    }
}
