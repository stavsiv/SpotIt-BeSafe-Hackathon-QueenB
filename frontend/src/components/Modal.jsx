import { useEffect, useRef } from 'react';
import { IconX } from '@tabler/icons-react';

// דיאלוג נגיש: <dialog> מובנה שומר את הפוקוס בתוכו ונסגר ב-Escape.
export default function Modal({ open, onClose, title, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`modal ${wide ? 'modal-wide' : ''}`} onClose={onClose} onCancel={onClose} aria-labelledby="modal-title">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--sp-3)' }}>
        <h2 id="modal-title" style={{ fontSize: 'var(--fs-lg)' }}>{title}</h2>
        <button className="icon-btn" onClick={onClose} aria-label="סגירה"><IconX size={20} /></button>
      </div>
      {open && children}
    </dialog>
  );
}
