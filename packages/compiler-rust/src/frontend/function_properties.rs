//! Ordinary data properties retain the owning callable rather than a copied record.
use super::*;

/// The JavaScript `name` a function object receives: its own name, else the
/// NamedEvaluation name of the binding it initializes (variable, identifier
/// assignment, object-literal property, class field, parameter or binding
/// default, `export default`). Member assignments and arguments give "".
pub(super) fn js_function_name(node: Node) -> Option<String> {
    // Functions planned from their binding (an object-literal property, a
    // variable or class field) and methods named by their key.
    if matches!(
        node.kind(),
        SyntaxKind::PropertyAssignment | SyntaxKind::VariableDeclaration | SyntaxKind::PropertyDeclaration
    ) && !node.initializer().is_nil()
    {
        return js_function_name(primitives::primitive_source(node.initializer()));
    }
    if matches!(
        node.kind(),
        SyntaxKind::MethodDeclaration | SyntaxKind::GetAccessor | SyntaxKind::SetAccessor
    ) && matches!(
        node.name().kind(),
        SyntaxKind::Identifier | SyntaxKind::StringLiteral | SyntaxKind::NumericLiteral
    ) {
        let prefix = match node.kind() {
            SyntaxKind::GetAccessor => "get ",
            SyntaxKind::SetAccessor => "set ",
            _ => "",
        };
        return Some(format!("{prefix}{}", node.name().text()));
    }
    if !matches!(
        node.kind(),
        SyntaxKind::FunctionDeclaration | SyntaxKind::FunctionExpression | SyntaxKind::ArrowFunction
    ) {
        return None;
    }
    if !node.name().is_nil() && node.name().kind() == SyntaxKind::Identifier {
        return Some(node.name().text().to_string());
    }
    if node.kind() == SyntaxKind::FunctionDeclaration {
        // `export default function () {}`
        return Some("default".into());
    }
    let mut current = node;
    let mut parent = node.parent();
    while matches!(
        parent.kind(),
        SyntaxKind::ParenthesizedExpression
            | SyntaxKind::AsExpression
            | SyntaxKind::SatisfiesExpression
            | SyntaxKind::TypeAssertionExpression
            | SyntaxKind::NonNullExpression
    ) {
        current = parent;
        parent = parent.parent();
    }
    let key = |name: Node| match name.kind() {
        SyntaxKind::Identifier | SyntaxKind::StringLiteral | SyntaxKind::NumericLiteral => {
            Some(name.text().to_string())
        }
        SyntaxKind::PrivateIdentifier => Some(name.text().to_string()),
        _ => None,
    };
    let inferred = match parent.kind() {
        SyntaxKind::VariableDeclaration
        | SyntaxKind::Parameter
        | SyntaxKind::BindingElement
        | SyntaxKind::PropertyDeclaration
        | SyntaxKind::PropertyAssignment
            if parent.initializer() == current =>
        {
            key(parent.name())
        }
        SyntaxKind::BinaryExpression
            if parent.right() == current
                && matches!(
                    parent.operator_token().kind(),
                    SyntaxKind::EqualsToken
                        | SyntaxKind::BarBarEqualsToken
                        | SyntaxKind::AmpersandAmpersandEqualsToken
                        | SyntaxKind::QuestionQuestionEqualsToken
                )
                && parent.left().kind() == SyntaxKind::Identifier =>
        {
            Some(parent.left().text().to_string())
        }
        SyntaxKind::ExportAssignment => Some("default".into()),
        _ => None,
    };
    Some(inferred.unwrap_or_default())
}

pub(super) fn owning_read(value: &Expr) -> bool {
    matches!(value, Expr::DynKeyGet { value, .. }
        if matches!(value.as_ref(), Expr::DynFrom { value, .. }
            if matches!(value.ty(), Type::Func { .. })))
}

impl Lowerer<'_> {
    fn constructor_property_guard(&mut self, node: Node) -> Result<(), String> {
        if matches!(
            node.kind(),
            SyntaxKind::PropertyAccessExpression | SyntaxKind::ElementAccessExpression
        ) {
            let source = self.checker.get_type_at_location(node.expression());
            if self.standard_callable_type(source).is_some() {
                return Err(self.refuse(
                    node,
                    "standard constructor properties require their native member adapter",
                ));
            }
        }
        Ok(())
    }

    pub(super) fn function_data_key(&mut self, node: Node, key: &str) -> Result<(), String> {
        self.constructor_property_guard(node)?;
        // `Codegen.toString = toString` (@protobufjs/codegen): a JavaScript
        // function's own data property shadows Function.prototype.toString.
        let parent = node.parent();
        if parameter_abi::is_javascript(node)
            && matches!(key, "toString" | "valueOf")
            && parent.kind() == SyntaxKind::BinaryExpression
            && parent.operator_token().kind() == SyntaxKind::EqualsToken
            && parent.left() == node
        {
            return Ok(());
        }
        // `plugin.name` (Recker's plugin manifest) reads the function's
        // JavaScript name; writes to the non-writable slot stay refused.
        let written = parent.kind() == SyntaxKind::BinaryExpression
            && parent.left() == node
            && matches!(
                parent.operator_token().kind(),
                SyntaxKind::EqualsToken
                    | SyntaxKind::PlusEqualsToken
                    | SyntaxKind::BarBarEqualsToken
                    | SyntaxKind::AmpersandAmpersandEqualsToken
                    | SyntaxKind::QuestionQuestionEqualsToken
            );
        if key == "name" && !written {
            return Ok(());
        }
        if matches!(
            key,
            "name"
                | "length"
                | "bind"
                | "call"
                | "apply"
                | "caller"
                | "arguments"
                | "constructor"
                | "__proto__"
                | "toString"
                | "valueOf"
                | "hasOwnProperty"
                | "isPrototypeOf"
                | "propertyIsEnumerable"
                | "toLocaleString"
        ) {
            return Err(self.refuse(
                node,
                "intrinsic function properties require their native member contract",
            ));
        }
        Ok(())
    }

    pub(super) fn function_member_key(&mut self, member: Node) -> Result<(), String> {
        let key = if member.kind() == SyntaxKind::PropertyAccessExpression {
            Some(member.name().text().to_owned())
        } else {
            self.literal_property_key(member.argument_expression())
        };
        if let Some(key) = key {
            self.function_data_key(member, &key)?;
        } else {
            self.constructor_property_guard(member)?;
        }
        Ok(())
    }
}
