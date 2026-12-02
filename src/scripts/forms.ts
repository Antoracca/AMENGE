// Gestion unifiée des formulaires (devis, contact, rendez-vous, avis).
// Sans backend : la demande est validée, archivée localement (démo) et peut être
// transmise à un service d'envoi (Formspree, Web3Forms, API maison…) via
// la variable d'environnement PUBLIC_FORM_ENDPOINT.

export type Submission = { type: string; data: Record<string, any>; ref: string; date: string };

export const makeRef = (prefix: string) => `${prefix}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

export async function submitForm(type: string, data: Record<string, any>, prefix = 'AME'): Promise<Submission> {
  const sub: Submission = { type, data, ref: makeRef(prefix), date: new Date().toISOString() };
  try {
    const all = JSON.parse(localStorage.getItem('ame-submissions') || '[]');
    all.push(sub);
    localStorage.setItem('ame-submissions', JSON.stringify(all.slice(-50)));
  } catch {}
  const endpoint = (import.meta as any).env?.PUBLIC_FORM_ENDPOINT as string | undefined;
  if (endpoint) {
    try {
      await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ _subject: `[AM Engineering] ${type} ${sub.ref}`, ...data, ref: sub.ref }) });
    } catch {}
  } else {
    await new Promise((r) => setTimeout(r, 900));
  }
  return sub;
}

export function formData(form: HTMLFormElement) {
  const fd = new FormData(form);
  const out: Record<string, any> = {};
  fd.forEach((v, k) => {
    if (out[k] !== undefined) out[k] = [].concat(out[k], v as any);
    else out[k] = v;
  });
  return out;
}

export function validate(form: HTMLFormElement) {
  let ok = true;
  form.querySelectorAll<HTMLInputElement>('[required]').forEach((el) => {
    const bad = el.type === 'checkbox' ? !el.checked : !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value)) || (el.type === 'tel' && el.value.replace(/\D/g, '').length < 8);
    el.classList.toggle('invalid', bad);
    el.setAttribute('aria-invalid', String(bad));
    if (bad) ok = false;
  });
  if (!ok) form.querySelector<HTMLElement>('.invalid')?.focus();
  return ok;
}

export const whatsappLink = (text: string) => `https://wa.me/2250767712644?text=${encodeURIComponent(text)}`;
