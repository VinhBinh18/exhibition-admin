import type React from "react";

export default function ContentLayout({
  title,
  children
}: Readonly<{
  title: string | React.ReactNode;
  children: React.ReactNode;
}>) {
  return (
    <div className="space-y-2">
      <div className="flex flex-row justify-between">
        {typeof title === "string" ? (
          <h1 className="text-lg font-bold tracking-tight lg:text-2xl">{title}</h1>
        ) : (
          <div className="flex flex-col">
            {title}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
