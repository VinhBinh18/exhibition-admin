import { useTranslations } from '@/hooks/use-translations';
import AgridTable, { AgridTableProps } from './agrid-table';

const AgridTableWithMultiligual = (props: AgridTableProps) => {
  const t = useTranslations('common');
  const localeText = {
    // Pagination
    page: t('page'),
    more: t('more'),
    to: t('to'),
    of: t('of'),
    next: t('next'),
    last: t('last'),
    first: t('first'),
    previous: t('previous'),
    
    // Loading and empty states
    loadingOoo: t('loadingOoo'),
    loadingError: t('loadingError'),
    noRowsToShow: t('noRowsToShow'),
    
    // Filter
    filterOoo: t('filterOoo'),
    equals: t('equals'),
    notEqual: t('notEqual'),
    blank: t('blank'),
    notBlank: t('notBlank'),
    empty: t('empty'),
    
    // Selection
    selectAll: t('selectAll'),
    searchOoo: t('searchOoo'),
    blanks: t('blanks'),
  };
    return (
        <AgridTable {...props} localeText={localeText}  />
    );
};

export default AgridTableWithMultiligual;

