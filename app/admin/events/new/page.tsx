import EventForm from "../event-form";

export default function NewEventPage() {
  return (
    <main className="min-h-screen p-6 md:p-10 font-sans">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <a href="/admin/events" className="text-emerald-mid text-sm underline">
          ← Volver a eventos
        </a>
        <EventForm />
      </div>
    </main>
  );
}
