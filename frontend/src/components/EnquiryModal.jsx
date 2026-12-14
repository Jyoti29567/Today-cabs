import { useEffect, useState } from 'react'
import { apiFetch } from '../utils/api'

function getTodayDate() {
  const today = new Date()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  return `${today.getFullYear()}-${month}-${day}`
}

export default function EnquiryModal({ open, title, mode, onClose }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', travellers: '2', travel_date: '', destination: title })
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    if (open) {
      setStatus('')
      setError('')
      setForm(current => ({ ...current, destination: title, travel_date: '' }))
    }
  }, [open, title])
  if (!open) return null

  const submit = async event => {
    event.preventDefault()
    setStatus('sending')
    setError('')
    try {
      const response = await apiFetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, travel_date: form.travel_date || null, mode }),
      })
      const data = await response.json()
      if (!response.ok) {
        const firstError = data.errors ? Object.values(data.errors)[0]?.[0] : null
        throw new Error(firstError || data.message || 'Unable to send your enquiry. Please try again.')
      }
      setStatus('sent')
    } catch (requestError) {
      setError(requestError.message || 'Unable to send your enquiry. Please try again.')
      setStatus('error')
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <div className="enquiry-modal" role="dialog" aria-modal="true">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        {status === 'sent' ? <div className="success-state"><span>✓</span><h2>Thank you!</h2><p>Your request has been received. Our travel expert will contact you soon.</p><button onClick={onClose}>Done</button></div> :
          <>
            <div className="enquiry-modal-head">
              <p className="kicker">{mode === 'callback' ? 'REQUEST A CALLBACK' : 'PLAN YOUR HOLIDAY'}</p>
              <h2>{title}</h2>
              <p>{mode === 'callback' ? 'Share your details and our India travel expert will call you back.' : 'Share your details and preferred travel date so our India travel expert can plan the right trip for you.'}</p>
            </div>
            <form onSubmit={submit}>
              <label>Full name<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Enter your name" /></label>
              <label>Phone number<input required type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" /></label>
              <label>Email<input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
              {mode !== 'callback' && (
                <>
                  <label>Travellers<select value={form.travellers} onChange={e => setForm({ ...form, travellers: e.target.value })}><option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option></select></label>
                  <label className="enquiry-date-field">
                    Preferred travel date
                    <input required type="date" min={getTodayDate()} value={form.travel_date} onChange={e => setForm({ ...form, travel_date: e.target.value })} />
                  </label>
                </>
              )}
              {error && <p className="enquiry-modal-error" role="alert">{error}</p>}
              <button className="submit-enquiry" type="submit" disabled={status === 'sending'}>{status === 'sending' ? 'Submitting...' : mode === 'callback' ? 'Request callback' : 'Send enquiry'}</button>
            </form>
            <p className="enquiry-modal-note">No spam. Our travel expert will contact you only about this request.</p>
          </>
        }
      </div>
    </div>
  )
}
