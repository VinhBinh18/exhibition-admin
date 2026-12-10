"use client";

import React, { useState } from "react";
import { SearchIcon, X } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Search() {
  const [search, setSearch] = useState("");

  const handleClear = () => {
    setSearch("");
  }
  return (
    <div className="ms-auto lg:me-auto lg:flex-1">
      {/* <div className="relative hidden max-w-sm flex-1 lg:block">
        <SearchIcon className="text-muted-foreground absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 cursor-pointer" onClick={() => {}}/>
        {search && (
          <X 
            className="text-muted-foreground absolute top-1/2 right-10 h-4 w-4 -translate-y-1/2 cursor-pointer hover:text-foreground" 
            onClick={handleClear}
          />
        )}
        <Input
          className="h-9 w-full cursor-pointer rounded-md border pr-4 text-sm shadow-xs"
          placeholder="Search..."
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div> */}
    </div>
  );
}
