"use client";
import Image from 'next/image';
import logoImg from '@/public/costing.png';

export default function Dashboard() {

  return (
      <div className="grid min-h-[calc(100dvh-4rem)] w-full place-items-center px-4 text-center">
        <div className="flex w-full max-w-3xl -translate-y-6 flex-col items-center justify-center">
          {/* <Image
            src={logoImg}
            alt="error-logo"
            className="h-auto w-full max-w-xl opacity-20"
            width={350}
            height={350}
            priority
          /> */}
          <h1 className="text-5xl font-bold text-gray-400">
            Exhibition Admin Dashboard
          </h1>
        </div>
      </div>
  );
}