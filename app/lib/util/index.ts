import { format, parse } from "date-fns";

export const handleExportExcel = (headers: any, data: any, fileName: string) => {
    const csvContent = [headers.join(','), ...data.map((row: any) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const formateDate = (date: string | undefined) => {
    if (!date) return '';
    
    try {
        // Try to parse DD/MM/YYYY format first
        if (date.includes('/') && date.split('/').length === 3) {
            const parsedDate = parse(date, 'dd/MM/yyyy', new Date());
            if (!isNaN(parsedDate.getTime())) {
                return format(parsedDate, "dd MMM yyyy");
            }
        }
        
        // Fallback to standard Date parsing
        const dateObj = new Date(date);
        if (!isNaN(dateObj.getTime())) {
            return format(dateObj, "dd MMM yyyy");
        }
        
        return date; // Return original string if parsing fails
    } catch (error) {
        return date; // Return original string on error
    }
}


export const formatNumber = (number: number, decimalPlaces: number = 0) => {
    return number.toLocaleString('en-US', {
        minimumFractionDigits: decimalPlaces,
        maximumFractionDigits: decimalPlaces
    });
}

export const handleFileDownload = (pathFileName: string, fileName: string) => {
    if (!pathFileName) return;
    
    // Create a temporary anchor element to trigger download
    const link = document.createElement('a');
    link.href = pathFileName;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
