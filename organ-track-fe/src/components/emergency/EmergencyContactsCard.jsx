import { useEffect, useState } from "react";
import { Check, Copy, Loader2, Phone, Plus, ShieldAlert, Trash2 } from "lucide-react";
import axios from "../../api/axios";
import { btnPrimary, btnSecondary } from "../landing/styles";

const inputCls =
  "min-h-12 w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-base text-ink outline-none transition-colors focus:border-brand-600 focus:ring-2 focus:ring-brand-200";
import {
  MAX_EMERGENCY_CONTACTS,
  sanitizePhoneForTel,
  validatePersonalContact,
} from "./emergencyLogic";
import { eText, eTr } from "./emergencyText";

/**
 * Shared Personal Emergency Contacts manager & display card (max 3 contacts).
 * Used inside Settings.jsx (ahead of time) and EmergencyHelp.jsx (if signed in).
 * Contacts stay visible even when Privacy Shield is ON so panicking users or helpers can call fast.
 */
export default function EmergencyContactsCard({
  lang,
  initialContacts = null,
  readOnly = false,
  onContactsChange = null,
}) {
  const isMm = lang === "mm";
  const leading = isMm ? "leading-[1.85]" : "leading-relaxed";

  const [contacts, setContacts] = useState(initialContacts ?? []);
  const [loading, setLoading] = useState(initialContacts === null);
  const [formOpen, setFormOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("charity");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [copiedPhone, setCopiedPhone] = useState(null);

  useEffect(() => {
    if (initialContacts !== null) {
      setContacts(initialContacts);
      setLoading(false);
      return undefined;
    }
    const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    axios
      .get("/emergency-contacts", { skipAuthRedirect: true })
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data?.contacts) ? res.data.contacts : [];
        setContacts(list);
        onContactsChange?.(list);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialContacts, onContactsChange]);

  const handleCopy = (raw) => {
    navigator.clipboard?.writeText(raw).then(() => {
      setCopiedPhone(raw);
      window.setTimeout(() => setCopiedPhone(null), 2000);
    }).catch(() => {});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const validationKey = validatePersonalContact({ label, phone });
    if (validationKey) {
      setError(eTr(eText.validationErrors[validationKey], lang));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await axios.post("/emergency-contacts", {
        label: label.trim(),
        phone: phone.trim(),
        category,
        note: note.trim() || null,
      });
      const created = res.data?.contact;
      if (created) {
        const next = [...contacts, created];
        setContacts(next);
        onContactsChange?.(next);
      }
      setLabel("");
      setPhone("");
      setCategory("charity");
      setNote("");
      setFormOpen(false);
    } catch (err) {
      const msg = err?.response?.data?.errors?.phone?.[0];
      setError(msg || eTr(eText.contactsSaveError, lang));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    if (deletingId !== null) return;
    setDeletingId(id);
    try {
      await axios.delete(`/emergency-contacts/${id}`);
      const next = contacts.filter((c) => c.id !== id);
      setContacts(next);
      onContactsChange?.(next);
    } catch {
      // Keep UI state honest if delete fails.
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section
      aria-labelledby="emergency-contacts-title"
      data-testid="emergency-contacts-card"
      className="rounded-3xl border border-line bg-white p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#FFF5F5] text-[#DC2626]">
          <ShieldAlert size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="emergency-contacts-title" className={`text-xl font-bold text-ink ${isMm ? "leading-[1.6]" : ""}`}>
            {eTr(eText.contactsTitle, lang)}
          </h2>
          <p className={`mt-1 text-body ${leading}`}>{eTr(eText.contactsSubtitle, lang)}</p>
        </div>
      </div>

      {!readOnly && (
        <p className={`mt-3 rounded-2xl bg-[#FAFDFB] px-3.5 py-2.5 text-xs font-medium text-muted border border-line ${leading}`}>
          {eTr(eText.contactsPrivacyNotice, lang)}
        </p>
      )}

      <div className="mt-4 space-y-3">
        {loading && (
          <div aria-hidden="true" className="h-16 animate-pulse rounded-2xl bg-[#F4F8F6] motion-reduce:animate-none" />
        )}

        {!loading && contacts.length === 0 && (
          <p className={`text-sm text-muted ${leading}`}>{eTr(eText.contactsEmpty, lang)}</p>
        )}

        {!loading && contacts.length > 0 && (
          <ul className="space-y-3">
            {contacts.map((contact) => {
              const telNumber = sanitizePhoneForTel(contact.phone);
              const catLabel = eTr(eText.categories[contact.category] ?? eText.categories.charity, lang);
              return (
                <li
                  key={contact.id}
                  data-testid={`saved-contact-${contact.id}`}
                  className="flex flex-col gap-3 rounded-2xl border border-line bg-[#FAFDFB] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <span className="inline-flex rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-bold text-brand-900">
                      {catLabel}
                    </span>
                    <p className={`mt-1 font-bold text-ink ${leading}`}>{contact.label}</p>
                    {contact.note && <p className={`text-sm text-body ${leading}`}>{contact.note}</p>}
                    <p className="mt-1 font-mono text-lg font-extrabold tracking-wide text-ink" dir="ltr">
                      {contact.phone}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {telNumber && (
                      <a
                        href={`tel:${telNumber}`}
                        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#DC2626] px-4 font-bold text-white transition-colors hover:bg-[#B91C1C]"
                      >
                        <Phone size={18} aria-hidden="true" />
                        {eTr(eText.callBtn, lang)}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopy(contact.phone)}
                      className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-brand-50"
                    >
                      {copiedPhone === contact.phone ? (
                        <Check size={16} className="text-brand-700" aria-hidden="true" />
                      ) : (
                        <Copy size={16} aria-hidden="true" />
                      )}
                      {eTr(copiedPhone === contact.phone ? eText.copiedBtn : eText.copyBtn, lang)}
                    </button>
                    {!readOnly && (
                      <button
                        type="button"
                        disabled={deletingId === contact.id}
                        aria-label={`${eTr(eText.removeContact, lang)} ${contact.label}`}
                        data-testid={`delete-contact-${contact.id}`}
                        onClick={() => handleDelete(contact.id)}
                        className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line bg-white text-body transition-colors hover:border-[#F5C2C2] hover:bg-[#FFF5F5] hover:text-[#B91C1C] disabled:opacity-60"
                      >
                        {deletingId === contact.id ? (
                          <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 size={18} aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {!readOnly && (
        <div className="mt-5">
          {contacts.length >= MAX_EMERGENCY_CONTACTS ? (
            <p className={`text-sm font-medium text-muted ${leading}`}>{eTr(eText.contactsMaxReached, lang)}</p>
          ) : !formOpen ? (
            <button
              type="button"
              data-testid="open-add-emergency-contact"
              onClick={() => {
                setError("");
                setFormOpen(true);
              }}
              className={btnSecondary}
            >
              <Plus size={19} aria-hidden="true" />
              {eTr(eText.addContactBtn, lang)}
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-line bg-[#FAFDFB] p-4 sm:p-5">
              <div>
                <label htmlFor="ec-label" className={`block text-sm font-bold text-ink ${leading}`}>
                  {eTr(eText.contactLabelField, lang)}
                </label>
                <p className={`text-xs text-muted ${leading}`}>{eTr(eText.contactLabelHint, lang)}</p>
                <input
                  id="ec-label"
                  type="text"
                  maxLength={80}
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className={`${inputCls} mt-1.5`}
                  data-testid="ec-label-input"
                />
              </div>

              <div>
                <label htmlFor="ec-phone" className={`block text-sm font-bold text-ink ${leading}`}>
                  {eTr(eText.contactPhoneField, lang)}
                </label>
                <p className={`text-xs text-muted ${leading}`}>{eTr(eText.contactPhoneHint, lang)}</p>
                <input
                  id="ec-phone"
                  type="tel"
                  dir="ltr"
                  maxLength={24}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`${inputCls} mt-1.5 font-mono`}
                  data-testid="ec-phone-input"
                />
              </div>

              <div>
                <p className={`text-sm font-bold text-ink ${leading}`}>{eTr(eText.contactCategoryField, lang)}</p>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {["charity", "family", "clinic"].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={category === cat}
                      onClick={() => setCategory(cat)}
                      className={`min-h-11 rounded-full border-2 px-4 text-sm font-bold transition-colors ${
                        category === cat
                          ? "border-brand-600 bg-brand-50 text-brand-900"
                          : "border-line bg-white text-ink hover:border-brand-300"
                      }`}
                    >
                      {eTr(eText.categories[cat], lang)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="ec-note" className={`block text-sm font-bold text-ink ${leading}`}>
                  {eTr(eText.contactNoteField, lang)}
                </label>
                <input
                  id="ec-note"
                  type="text"
                  maxLength={120}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className={`${inputCls} mt-1.5`}
                />
              </div>

              {error && (
                <p role="alert" className={`text-sm font-bold text-[#B91C1C] ${leading}`}>
                  {error}
                </p>
              )}

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="submit"
                  disabled={busy}
                  data-testid="ec-submit-btn"
                  className={btnPrimary}
                >
                  {busy && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
                  {eTr(busy ? eText.savingContact : eText.saveContact, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className={btnSecondary}
                >
                  {eTr(eText.reportCancel, lang)}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
