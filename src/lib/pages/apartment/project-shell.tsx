"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import "./project-shell.css";
import { AppRoutes } from "@/lib/core/configs/appRoutes";

type Props = {
  /** Mục cuối của đường dẫn. */
  crumb: string;
  title: string;
  backUrl: string;
  children: ReactNode;
};

const ProjectShell = ({ crumb, title, backUrl, children }: Props) => {
  const router = useRouter();
  return (
    <div className="project-page">
      <nav aria-label="Đường dẫn">
        <Link href={AppRoutes.apartment.url}>{AppRoutes.apartment.name}</Link> <span>/</span> <b>{crumb}</b>
      </nav>
      <h1>
        <button type="button" aria-label="Quay lại" onClick={() => router.push(backUrl)}><ArrowLeft size={24} /></button>
        {title}
      </h1>
      {children}
    </div>
  );
};

export default ProjectShell;
