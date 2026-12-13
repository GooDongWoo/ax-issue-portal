"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DOMAIN_CONFIG } from "@/config/domain";

/**
 * Structured Issue Intake Form (Next.js Client Component).
 *
 * Uses `"use client"` because it manages interactive form state and submits
 * JSON to `POST /api/issues`, which persists the Issue and fires the
 * `issue.created` Webhook event.
 */
export default function NewIssuePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(DOMAIN_CONFIG.categories[0].value);
  const [targetModule, setTargetModule] = useState(
    DOMAIN_CONFIG.targetModules[0].value
  );
  const [priority, setPriority] = useState("MEDIUM");
  const [description, setDescription] = useState("");
  const [reproSteps, setReproSteps] = useState("");
  const [expectedResult, setExpectedResult] = useState("");
  const [actualResult, setActualResult] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          targetModule,
          priority,
          description,
          reproSteps,
          expectedResult,
          actualResult,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setErrorMessage(payload.error || "Failed to create issue.");
        setSubmitting(false);
        return;
      }

      router.push("/webhooks");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unexpected network error."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Submit New Issue
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Submitting this form saves the issue to SQLite and dispatches an
            HMAC-signed <code className="text-xs">issue.created</code> webhook.
          </p>
        </div>
        <Link
          href="/"
          className="text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          ← Back
        </Link>
      </div>

      {errorMessage && (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMessage}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-slate-800"
          >
            Title <span className="text-rose-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            required
            minLength={3}
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Concise summary of the issue or request"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-slate-800"
            >
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            >
              {DOMAIN_CONFIG.categories.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="targetModule"
              className="block text-sm font-medium text-slate-800"
            >
              Target Module
            </label>
            <select
              id="targetModule"
              value={targetModule}
              onChange={(e) => setTargetModule(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            >
              {DOMAIN_CONFIG.targetModules.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="priority"
              className="block text-sm font-medium text-slate-800"
            >
              Priority
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            >
              {DOMAIN_CONFIG.priorities.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-slate-800"
          >
            Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="description"
            required
            minLength={10}
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe context, symptoms, and any relevant error codes"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reproSteps"
            className="block text-sm font-medium text-slate-800"
          >
            Reproduction Steps (Optional, recommended for AI triage)
          </label>
          <textarea
            id="reproSteps"
            rows={3}
            value={reproSteps}
            onChange={(e) => setReproSteps(e.target.value)}
            placeholder={"1. Run command...\n2. Trigger event...\n3. Observe error..."}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expectedResult"
              className="block text-sm font-medium text-slate-800"
            >
              Expected Behavior
            </label>
            <textarea
              id="expectedResult"
              rows={2}
              value={expectedResult}
              onChange={(e) => setExpectedResult(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="actualResult"
              className="block text-sm font-medium text-slate-800"
            >
              Actual Behavior
            </label>
            <textarea
              id="actualResult"
              rows={2}
              value={actualResult}
              onChange={(e) => setActualResult(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {submitting ? "Submitting & Firing Webhook..." : "Create Issue"}
          </button>
        </div>
      </form>
    </div>
  );
}
