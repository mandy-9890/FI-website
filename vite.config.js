import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(() => {
  const invoiceOnly = process.env.VITE_INVOICE_ONLY === 'true'

  return {
    plugins: [
      react(),
      {
        name: 'invoice-page-meta',
        transformIndexHtml(html) {
          if (!invoiceOnly) return html
          return html
            .replace(/<title>[\s\S]*?<\/title>/, '<title>Invoice Generator</title>')
            .replace(
              /(<meta\s+name="description"\s+content=")[^"]*(")/,
              '$1Invoice Generator$2'
            )
        },
      },
    ],
  }
})
