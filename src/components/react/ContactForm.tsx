import { useState } from 'react';
import type { FormEvent } from 'react';

export default function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus('sending');

    // TODO: API-Route oder externen Service anbinden
    // Beispiel: fetch('/api/contact', { method: 'POST', body: formData })

    setTimeout(() => setStatus('success'), 1000); // Platzhalter
  }

  if (status === 'success') {
    return (
      <div className="max-w-xl mx-auto text-center py-12">
        <h3 className="text-2xl font-bold text-green-600 mb-3">Nachricht gesendet!</h3>
        <p className="text-gray-600">Wir melden uns in Kürze bei Ihnen.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-5">
      <h2 className="text-3xl font-bold text-center mb-8">Kontakt</h2>

      <div>
        <label htmlFor="name" className="block text-sm font-medium mb-1">Name *</label>
        <input
          type="text"
          id="name"
          name="name"
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium mb-1">E-Mail *</label>
        <input
          type="email"
          id="email"
          name="email"
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium mb-1">Telefon</label>
        <input
          type="tel"
          id="phone"
          name="phone"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      <div>
        <label htmlFor="message" className="block text-sm font-medium mb-1">Nachricht *</label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === 'sending' ? 'Wird gesendet...' : 'Nachricht senden'}
      </button>
    </form>
  );
}
