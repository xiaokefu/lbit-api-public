# Security

Do not commit API keys.

Use environment variables in external applications:

```bash
export LBIT_API_KEY="lbit_sk_..."
```

If a key is exposed, revoke it in the L-bit web app and generate a new one.

The public API client does not contain the private L-bit parser, registry, prompts, or server deployment configuration.
