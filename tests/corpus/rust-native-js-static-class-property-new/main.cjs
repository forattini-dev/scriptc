'use strict';
// grpc-js's channel credentials attach a connector class to a static property
// after the outer class definition, then construct it through that property.
class CertificateProviderChannelCredentialsImpl {
  constructor(name) {
    this.name = name;
    this.refs = 0;
  }
  ref() {
    this.refs += 1;
  }
  _createSecureConnector(target, options) {
    this.ref();
    return new CertificateProviderChannelCredentialsImpl.SecureConnectorImpl(this, target, options);
  }
}
CertificateProviderChannelCredentialsImpl.SecureConnectorImpl = class {
  constructor(parent, target, options) {
    this.parent = parent;
    this.target = target;
    this.options = options;
  }
  describe() {
    return `${this.parent.name}->${this.target}:${this.options.port}`;
  }
};
const credentials = new CertificateProviderChannelCredentialsImpl('tls');
const connector = credentials._createSecureConnector('grpc.test', { port: 443 });
console.log(connector.describe(), credentials.refs, connector instanceof CertificateProviderChannelCredentialsImpl.SecureConnectorImpl);
