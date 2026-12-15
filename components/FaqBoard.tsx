'use client';
import { useEffect, useState } from 'react';
import { ChevronDown, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { FAQ_CATEGORIES } from '@/lib/validation';
import { loginHref } from '@/lib/safe-next';

export type F = {
  id: string;
  title: string;
  content: string;
  category: string;
  canEdit?: boolean;
  canAnswer?: boolean;
};
/** The FAQ list and its forms. The first list comes from the server with the page; it is read again when the
 *  window regains focus, so answers written meanwhile show up. */
export default function FaqBoard({ initialItems, loggedIn }: { initialItems: F[]; loggedIn: boolean }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems),
    [open, setOpen] = useState(initialItems[0]?.id ?? ''),
    [write, setWrite] = useState(false),
    [editing, setEditing] = useState<F | null>(null),
    [deleting, setDeleting] = useState<F | null>(null);
  useEffect(() => {
    async function load() {
      try {
        const r = await fetch('/api/faqs', { cache: 'no-store' });
        if (r.ok) setItems(await r.json());
      } catch {}
    }
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, []);
  useEffect(() => {
    const modal = editing || deleting;
    if (!modal) return;
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setEditing(null);
        setDeleting(null);
      }
    }
    document.addEventListener('keydown', close);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', close);
      document.body.style.overflow = '';
    };
  }, [editing, deleting]);
  async function toggleWrite() {
    if (write) {
      setWrite(false);
      return;
    }
    if (!loggedIn) {
      router.push(loginHref('/faq'));
      return;
    }
    setWrite(true);
  }
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch('/api/faqs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (r.ok) {
      setItems([await r.json(), ...items]);
      setWrite(false);
      return;
    }
    if (r.status === 401) {
      router.push(loginHref('/faq'));
      return;
    }
    alert((await r.json()).error);
  }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch(`/api/faqs/${editing.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
    });
    if (r.ok) {
      const updated = await r.json();
      setItems(items.map((i) => (i.id === editing.id ? { ...i, ...updated } : i)));
      setEditing(null);
    } else alert((await r.json()).error);
  }
  async function remove() {
    if (!deleting) return;
    const r = await fetch(`/api/faqs/${deleting.id}`, { method: 'DELETE' });
    if (r.ok) {
      setItems(items.filter((i) => i.id !== deleting.id));
      setDeleting(null);
    } else alert((await r.json()).error);
  }
  return (
    <>
      <section className="faq-wrap">
        <div className="faq-head">
          <span>전체 {items.length}</span>
          <button onClick={toggleWrite}>
            <Plus /> 질문 작성
          </button>
        </div>
        {write && (
          <form className="faq-form" onSubmit={add}>
            <select name="category" aria-label="분류">
              {FAQ_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              name="title"
              placeholder="질문을 입력해 주세요."
              aria-label="질문"
              maxLength={120}
              required
            />
            <button>등록하기</button>
          </form>
        )}
        <div className="accordion">
          {items.map((x) => (
            <article key={x.id} className={open === x.id ? 'opened' : ''}>
              <button
                type="button"
                onClick={() => setOpen(open === x.id ? '' : x.id)}
                aria-expanded={open === x.id}
                aria-controls={`faq-${x.id}`}
              >
                <span>{x.category}</span>
                <b>{x.title}</b>
                <ChevronDown aria-hidden="true" />
              </button>
              {/* inert while closed: the panel is only squeezed to 0 height, its buttons must not take focus.
                  The inner div is what gets squeezed, so an answer of any length opens fully. */}
              <div id={`faq-${x.id}`} inert={open !== x.id}>
                <div>
                  <p>{x.content}</p>
                  {x.canEdit && (
                    <aside>
                      <button onClick={() => setEditing(x)}>수정</button>
                      <button onClick={() => setDeleting(x)}>삭제</button>
                    </aside>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      {editing && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setEditing(null)}>
          <section className="faq-modal" role="dialog" aria-modal="true" aria-labelledby="edit-title">
            <button className="modal-close" onClick={() => setEditing(null)} aria-label="닫기">
              <X />
            </button>
            <span>EDIT QUESTION</span>
            <h2 id="edit-title">{editing.canAnswer ? '질문과 답변 수정' : '질문 수정'}</h2>
            <form onSubmit={save}>
              <label>
                질문 제목
                <input name="title" defaultValue={editing.title} required autoFocus />
              </label>
              {editing.canAnswer && (
                <label>
                  답변
                  <textarea name="content" defaultValue={editing.content} required />
                </label>
              )}
              <div className="modal-actions">
                <button type="button" onClick={() => setEditing(null)}>
                  취소
                </button>
                <button>수정 완료</button>
              </div>
            </form>
          </section>
        </div>
      )}
      {deleting && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && setDeleting(null)}
        >
          <section
            className="faq-modal delete-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <button className="modal-close" onClick={() => setDeleting(null)} aria-label="닫기">
              <X />
            </button>
            <span>DELETE QUESTION</span>
            <h2 id="delete-title">질문을 삭제할까요?</h2>
            <p>삭제한 질문은 다시 복구할 수 없습니다.</p>
            <div className="modal-actions">
              <button onClick={() => setDeleting(null)}>취소</button>
              <button className="danger" onClick={remove}>
                삭제하기
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
