import React from "react";
import { Link } from "react-router-dom";
import { FileUser, PlayCircle, PlusCircle, LibraryBig } from "lucide-react";

const cards = [
  {
    title: "All Users",
    description: "Open the user table and manage profiles.",
    icon: <FileUser className="h-8 w-8" />,
    to: "/users",
    accent: "from-sky-500 to-blue-600",
  },
  {
    title: "Run PSO",
    description: "Launch PSO v1 or v2 from the matching panel.",
    icon: <PlayCircle className="h-8 w-8" />,
    to: "/new",
    accent: "from-emerald-500 to-teal-600",
  },
  {
    title: "Add Resource",
    description: "Create a new resource entry from the admin panel.",
    icon: <PlusCircle className="h-8 w-8" />,
    to: "/add-resource",
    accent: "from-orange-500 to-amber-600",
  },
  {
    title: "Show Resources",
    description: "View the full resource list in one place.",
    icon: <LibraryBig className="h-8 w-8" />,
    to: "/show-resource",
    accent: "from-violet-500 to-indigo-600",
  },
];

const HomeLanding = () => {
  return (
    <div className="min-h-[calc(100vh-3rem)] rounded-3xl bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
            Admin Workspace
          </p>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 md:text-6xl">
        👋 Welcome Admin Dashboard
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 md:text-lg">
            This is the home screen. Each card takes you to a separate module so users, PSO, and resources stay isolated.
          </p>
        </div>

        <div className="grid gap-5 grid-cols-1 xl:grid-cols-2">
          {cards.map((card) => (
            <Link
              key={card.title}
              to={card.to}
              className="group relative overflow-hidden rounded-lg border border-white/60 bg-white/80 p-6 shadow-lg shadow-slate-200/70 backdrop-blur transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className={`mb-5 inline-flex rounded-2xl bg-gradient-to-r ${card.accent} p-3 text-white shadow-lg`}>
                {card.icon}
              </div>
              <h2 className="text-2xl font-bold text-slate-900">{card.title}</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">{card.description}</p>
              <div className="mt-6 text-sm font-semibold text-slate-900 transition group-hover:translate-x-1">
                Open section →
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomeLanding;
