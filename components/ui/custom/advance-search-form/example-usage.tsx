// Example usage of CheckboxForm component
import { CheckboxForm, CheckboxFormItem } from '@/components/ui/custom/advance-search-form';

// Example configuration for the form shown in the image
const searchFormItems: CheckboxFormItem[] = [
  // Text Input Fields
  {
    type: 'input',
    name: 'orderCode',
    label: 'Order Code',
    placeholder: 'Enter order code',
    enableCheckbox: true,
  },
  {
    type: 'input',
    name: 'lot',
    label: 'Lot',
    placeholder: 'Enter lot',
    enableCheckbox: true,
  },
  {
    type: 'input',
    name: 'color',
    label: 'Color',
    placeholder: 'Enter color',
    enableCheckbox: true,
  },
  {
    type: 'input',
    name: 'buyerStyleRef',
    label: 'BuyerStyleRef',
    placeholder: 'Enter buyer style ref',
    enableCheckbox: true,
  },
  {
    type: 'input',
    name: 'sampleDevStyle',
    label: 'Sample Dev Style',
    placeholder: 'Enter sample dev style',
    enableCheckbox: true,
  },

  // Dropdown Fields
  {
    type: 'combobox',
    name: 'statusOC',
    label: 'Status OC',
    options: [
      { value: 'pending', label: 'Pending' },
      { value: 'approved', label: 'Approved' },
      { value: 'rejected', label: 'Rejected' },
    ],
    enableCheckbox: true,
  },
  {
    type: 'combobox',
    name: 'statusTNA',
    label: 'Status TNA',
    options: [
      { value: 'draft', label: 'Draft' },
      { value: 'submitted', label: 'Submitted' },
      { value: 'reviewed', label: 'Reviewed' },
    ],
    enableCheckbox: true,
  },
  {
    type: 'combobox',
    name: 'salesGroup',
    label: 'Sales Group',
    options: [
      { value: 'group1', label: 'Sales Group 1' },
      { value: 'group2', label: 'Sales Group 2' },
      { value: 'group3', label: 'Sales Group 3' },
    ],
    enableCheckbox: true,
  },
  {
    type: 'combobox',
    name: 'product',
    label: 'Product',
    options: [
      { value: 'product1', label: 'Product 1' },
      { value: 'product2', label: 'Product 2' },
      { value: 'product3', label: 'Product 3' },
    ],
    enableCheckbox: true,
  },
  {
    type: 'combobox',
    name: 'factory',
    label: 'Factory',
    options: [
      { value: 'factory1', label: 'Factory 1' },
      { value: 'factory2', label: 'Factory 2' },
      { value: 'factory3', label: 'Factory 3' },
    ],
    enableCheckbox: true,
  },
  {
    type: 'combobox',
    name: 'laundry',
    label: 'Laundry',
    options: [
      { value: 'laundry1', label: 'Laundry 1' },
      { value: 'laundry2', label: 'Laundry 2' },
      { value: 'laundry3', label: 'Laundry 3' },
    ],
    enableCheckbox: true,
  },

  // Date Range Fields - Raw Material ETA
  {
    type: 'datepicker',
    name: 'rawMaterialETAFrom',
    label: 'From Date',
    groupWith: 'rawMaterialETA',
    enableCheckbox: true,
  },
  {
    type: 'datepicker',
    name: 'rawMaterialETATo',
    label: 'To Date',
    groupWith: 'rawMaterialETA',
    enableCheckbox: true,
  },

  // Date Range Fields - Delivery Date
  {
    type: 'datepicker',
    name: 'deliveryDateFrom',
    label: 'From Date',
    groupWith: 'deliveryDate',
    enableCheckbox: true,
  },
  {
    type: 'datepicker',
    name: 'deliveryDateTo',
    label: 'To Date',
    groupWith: 'deliveryDate',
    enableCheckbox: true,
  },
];

// Usage in a component
export function SearchPage() {
  const handleSubmit = (data: any) => {
    console.log('Form submitted with data:', data);
    // Only enabled fields will be included in the data
  };

  const handleReset = () => {
    console.log('Form reset');
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Advanced Search</h1>
      <CheckboxForm
        items={searchFormItems}
        onSubmit={handleSubmit}
        onReset={handleReset}
        submitButtonText="Search"
        resetButtonText="Reset"
        showActionButtons={true}
      />
    </div>
  );
}
