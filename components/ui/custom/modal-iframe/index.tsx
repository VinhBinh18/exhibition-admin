'use client';

import React, { useRef, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { stringify } from 'qs';

interface ReportDialogProps {
  isOpen: boolean;
  handleClose: () => void;
  params: any;
  idReport: string;
}

const ReportDialog: React.FC<ReportDialogProps> = ({
  handleClose,
  isOpen,
  params,
  idReport,
}) => {
  const loadingRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const makeReportLink = (reportParams = {}, zoom = 100) => {
    const reportViewerUrl = 'https://gtas.ppj-international.com/GTASReportviewer';
    const reportParamDefaults = {
      'rs:Command': 'Render',
      'rs:Embed': 'true',
    };

    // Remove leading '/' from params if it exists
    const cleanParams = params && params.startsWith('/') ? params.substring(1) : params;

    const reportSP = new URLSearchParams({ ...reportParamDefaults, ...reportParams });

    return `${reportViewerUrl}?${stringify({
      reportlink: cleanParams,
    })}%26IdReport=${idReport}&${reportSP.toString()}`;
  };


  useEffect(() => {
    if (isOpen && params) {
      setTimeout(() => {
        if (iframeRef.current) {
          iframeRef.current.height = '100%';
          iframeRef.current.width = '100%';
          iframeRef.current.style.borderRight = '2px solid rgba(74,74,74,0.5)';
          iframeRef.current.style.borderBottom = '2px solid rgba(74,74,74,0.5)';
          iframeRef.current.setAttribute('sandbox', 'allow-scripts allow-top-navigation');

          const handleLoad = (event: Event) => {
            if (loadingRef.current) {
              loadingRef.current.style.display = 'none';
            }
            setTimeout(() => {
              if (iframeRef.current) {
                iframeRef.current.style.opacity = '1';
                const matches = iframeRef.current.querySelectorAll('iframe');
                if (Array.isArray(matches)) {
                  matches.forEach((ele: any) => {
                    ele.setAttribute('sandbox', 'allow-scripts allow-top-navigation');
                  });
                }
              }
            }, 150);
            event.preventDefault();
          };

          iframeRef.current.addEventListener('load', handleLoad);
        }
      }, 0);
    }
  }, [isOpen, params]);

  console.log('makeReportLink()', `${makeReportLink()}%26IdReport=${idReport}`);
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent 
        className="w-full h-full max-w-none max-h-none p-0 m-0 rounded-none"
        style={{
          width: '100vw',
          height: '100vh',
          maxWidth: '100vw',
          maxHeight: '100vh',
        }}
      >
        <DialogHeader className="p-3 bg-gray-50 border-b">
          <div className="flex justify-between items-center">
            <DialogTitle className="text-lg font-semibold m-0">
              {params && params.startsWith('/') ? params.substring(1) : params}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div 
          className="relative w-full h-full"
          style={{
            width: '100vw',
            height: 'calc(100vh - 60px)',
            position: 'relative',
          }}
        >
          {/* Loading overlay */}
          <div
            ref={loadingRef}
            className="absolute inset-0 flex items-center justify-center bg-white z-10"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              flexDirection: 'column',
              justifyContent: 'center',
              zIndex: 3,
            }}
          >
            <div className="text-lg">Loading...</div>
          </div>

          {/* Report iframe */}
          <iframe
            ref={iframeRef}
            title="report"
            src={makeReportLink()}
            style={{ 
              opacity: 0,
              width: '100%',
              height: '100%',
              border: 'none',
            }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReportDialog;