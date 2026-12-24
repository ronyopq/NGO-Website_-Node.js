"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import {
  bulkFaqAction,
  deleteFaqAction,
  importFaqsAction,
  moveFaqAction,
  saveFaqAction,
  toggleFaqAction,
  type ActionState,
} from "@/app/admin/collections-actions";
import { Notice } from "@/components/admin/kit";
import { ClientPager, usePageSlice } from "@/components/client-pager";
import type { Faq } from "@/lib/admin/collections";

const blank = (): Faq => ({ id: 0, question: "", answer: "", enabled: true, sortOrder: 0 });

export function FaqManager({
  faqs,
  canCreate,
  canEdit,
  canDelete,
}: {
  faqs: Faq[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<Faq | null>(null);
  const [page, setPage] = useState(1);
  const perPage = 20;
  const [checked, setChecked] = useState<number[]>([]);
  const [state, formAction, pending] = useActionState<ActionState, FormData>(saveFaqAction, {});
  const [importState, importAction, importing] = useActionState<ActionState, FormData>(importFaqsAction, {});

  const { rows, total, pages, page: currentPage } = usePageSlice(faqs, page, perPage);
  const offset = (currentPage - 1) * perPage;

  return (
    <div>
      <Notice state={importState} />

      <div className="wp-toolbar">
        <div className="wp-toolbar-left">
          {canCreate ? (
            <button type="button" className="button button-primary" onClick={() => setEditing(blank())}>
              + Add question
            </button>
          ) : null}
          {canCreate ? (
            <form action={importAction}>
              <button type="submit" className="button" disabled={importing}>
                {importing ? "Importing…" : faqs.length === 0 ? "Import the current questions" : "Import missing questions"}
              </button>
            </form>
          ) : null}
        </div>
        <div className="wp-toolbar-right">
          <span className="displaying-num">
            {faqs.length} item{faqs.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {canEdit || canDelete ? (
        <form action={bulkFaqAction} className="tablenav bulk-actions">
          <label>
            <span className="screen-reader-text">Bulk action</span>
            <select name="bulkAction" defaultValue="">
              <option value="">Bulk actions</option>
              <option value="show">Show on the site</option>
              <option value="hide">Hide from the site</option>
              {canDelete ? <option value="delete">Move to trash</option> : null}
            </select>
          </label>
          {checked.map((id) => (
            <input key={id} type="hidden" name="selected" value={id} />
          ))}
          <button type="submit" className="button" disabled={checked.length === 0}>
            Apply
          </button>
        </form>
      ) : null}

      {faqs.length === 0 ? (
        <div className="media-empty">
          <p>
            <strong>No questions have been added yet.</strong>
          </p>
          <p>Import the questions already on the FAQ page, or write a new one.</p>
        </div>
      ) : (
        <ul className="faq-list" id="faq-manager-list">
          {rows.map((faq, index) => (
            <li key={faq.id} className={`faq-item${faq.enabled ? "" : " is-hidden"}`}>
              {canEdit || canDelete ? (
                <label className="faq-item-check">
                  <input
                    type="checkbox"
                    checked={checked.includes(faq.id)}
                    onChange={(e) => setChecked((prev) => (e.target.checked ? [...prev, faq.id] : prev.filter((c) => c !== faq.id)))}
                  />
                  <span className="screen-reader-text">Select this question</span>
                </label>
              ) : null}

              <div className="faq-item-body">
                <button type="button" className="faq-item-question" onClick={() => canEdit && setEditing(faq)}>
                  {faq.question}
                </button>
                <p className="faq-item-answer">{faq.answer}</p>
                <p className="faq-item-meta">
                  {faq.enabled ? <span className="wp-badge wp-badge-good">Shown</span> : <span className="wp-badge wp-badge-warn">Hidden</span>}
                  <span className="description">Position {offset + index + 1}</span>
                </p>
              </div>

              <div className="faq-item-actions">
                {canEdit ? (
                  <>
                    <button type="button" className="button button-small" onClick={() => setEditing(faq)}>
                      Edit
                    </button>
                    <form action={moveFaqAction}>
                      <input type="hidden" name="id" value={faq.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button type="submit" className="button button-small" aria-label="Move up">
                        ↑
                      </button>
                    </form>
                    <form action={moveFaqAction}>
                      <input type="hidden" name="id" value={faq.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button type="submit" className="button button-small" aria-label="Move down">
                        ↓
                      </button>
                    </form>
                    <form action={toggleFaqAction}>
                      <input type="hidden" name="id" value={faq.id} />
                      <button type="submit" className="button button-small">
                        {faq.enabled ? "Hide" : "Show"}
                      </button>
                    </form>
                  </>
                ) : null}
                {canDelete ? (
                  <button
                    type="button"
                    className="button button-small button-danger"
                    onClick={async () => {
                      if (!window.confirm("Delete this question?")) return;
                      const data = new FormData();
                      data.set("id", String(faq.id));
                      await deleteFaqAction(data);
                      router.refresh();
                    }}
                  >
                    Delete
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      <ClientPager
        page={currentPage}
        pages={pages}
        total={total}
        perPage={perPage}
        onPage={setPage}
        noun="question"
        nounPlural="questions"
        scrollTargetId="faq-manager-list"
      />

      {editing ? (
        <FaqEditor
          key={editing.id || "new"}
          faq={editing}
          canEdit={editing.id === 0 ? canCreate : canEdit}
          formAction={formAction}
          state={state}
          pending={pending}
          onClose={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}

function FaqEditor({
  faq,
  canEdit,
  formAction,
  state,
  pending,
  onClose,
}: {
  faq: Faq;
  canEdit: boolean;
  formAction: (payload: FormData) => void;
  state: ActionState;
  pending: boolean;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<Faq>(faq);

  return (
    <div className="media-detail-backdrop" onClick={onClose}>
      <aside className="media-detail collection-editor" role="dialog" aria-label={faq.id ? "Edit question" : "Add a question"} onClick={(e) => e.stopPropagation()}>
        <header className="media-detail-header">
          <h2>{faq.id ? "Edit question" : "Add a question"}</h2>
          <button type="button" className="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <form action={formAction} className="wp-form-body">
          <input type="hidden" name="id" value={draft.id || ""} />
          <input type="hidden" name="sortOrder" value={draft.sortOrder} />

          <label className="wp-field is-wide">
            <span className="wp-field-label">Question</span>
            <input
              className="regular-text"
              name="question"
              value={draft.question}
              onChange={(e) => setDraft({ ...draft, question: e.target.value })}
              required
              disabled={!canEdit}
            />
          </label>

          <label className="wp-field is-wide">
            <span className="wp-field-label">Answer</span>
            <textarea
              className="regular-text"
              name="answer"
              rows={8}
              value={draft.answer}
              onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
              required
              disabled={!canEdit}
            />
          </label>

          <label className="wp-check">
            <input type="checkbox" name="enabled" checked={draft.enabled} onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })} disabled={!canEdit} /> Show
            this question on the website
          </label>

          <Notice state={state} />

          <div className="wp-form-actions">
            <button type="submit" className="button button-primary" disabled={!canEdit || pending}>
              {pending ? "Saving…" : draft.id ? "Save question" : "Add question"}
            </button>
            <button type="button" className="button" onClick={onClose}>
              Close
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
