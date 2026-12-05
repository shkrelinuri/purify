"use client";

import { useState } from "react";
import { teachings } from "@/lib/data/seeds";

export default function AdminPanel() {
  const [items, setItems] = useState(teachings);

  return (
    <main className="content">
      <h1>Admin</h1>
      <section className="card">
        <p className="eyebrow">Teachings</p>
        {items.map((item) => (
          <article className="admin-row" key={item.id}>
            <strong>{item.reference}</strong>
            <p>{item.text_en}</p>
            <select
              value={item.status}
              onChange={(event) =>
                setItems((current) =>
                  current.map((row) =>
                    row.id === item.id
                      ? {
                          ...row,
                          status: event.target.value as typeof row.status,
                        }
                      : row,
                  ),
                )
              }
            >
              <option value="needs_review">needs_review</option>
              <option value="approved">approved</option>
              <option value="rejected">rejected</option>
            </select>
          </article>
        ))}
      </section>
      <section className="card">
        <p className="eyebrow">Challenges</p>
        <p>Challenge CRUD will save through the Supabase content adapter.</p>
      </section>
      <section className="card">
        <p className="eyebrow">Messages</p>
        <p>Milestone and benefit message translations can be managed here.</p>
      </section>
    </main>
  );
}
