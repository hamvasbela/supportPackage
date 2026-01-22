import { LightningElement, api, track } from "lwc";
import getCases from "@salesforce/apex/CcpCaseController.getCases";
import { showError, customDE, caseTypes, casePriors } from "c/ccpUtils";

export default class CcpCaseManager extends LightningElement {
  @api contract;
  @api conExpired;

  @track allCases = [];
  @track filteredCases = [];
  @track viewMode = "kanban"; // 'kanban' or 'list'
  searchTerm = "";
  showSpinner = false;
  searchTimeout;

  // Filter State
  @track showFilters = false;
  @track dateFrom = null;
  @track dateTo = null;
  @track statusGroup = "active"; // "active" (On-going) vs "archived" (Not Supported/Rejected)
  @track filterPriority = "";
  @track filterType = "";
  @track filterStatus = "";

  // Pagination & Sorting State
  @track pageNumber = 1;
  @track pageSize = 10;
  @track totalCount = 0;
  @track sortBy = "createdDate";
  @track sortDirection = "desc";

  @track selectedCase;

  caseTypes = [{ label: '-- All types --', value: '' }, ...caseTypes];
  casePriors = [{ label: '-- All priorities --', value: '' }, ...casePriors];
  
  statusGroupOptions = [
    { label: 'On-going Cases', value: 'active' },
    { label: 'Rejected / Not Supported', value: 'archived' }
  ];

  get specificStatusOptions() {
    const opts = [{ label: '-- All Statuses --', value: '' }];
    const statusMap = this.statusGroup === 'active' 
        ? ['New', 'Planned', 'In Progress', 'Ready For Testing', 'Accepted']
        : ['Rejected', 'Not Supported'];
    
    statusMap.forEach(s => opts.push({ label: s, value: s }));
    return opts;
  }

  get filterBtnVariant() {
    return this.showFilters ? 'brand' : 'bare';
  }

  get filterPanelClass() {
    return this.showFilters ? 'filter-panel is-expanded' : 'filter-panel';
  }

  get isArchived() {
    return this.statusGroup === 'archived';
  }

  get activeStatusClass() {
    return this.statusGroup === 'active' ? 'brand' : 'neutral';
  }

  get archivedStatusClass() {
    return this.statusGroup === 'archived' ? 'brand' : 'neutral';
  }

  get activeBadges() {
    const badges = [];
    // Always show status group badge as requested
    if (this.statusGroup === 'active') {
        badges.push({ label: 'On-going Cases', color: 'badge-orange' });
    } else {
        badges.push({ label: 'Archived', color: 'badge-orange' });
    }

    if (this.dateFrom) badges.push({ label: `From: ${this.dateFrom}`, color: 'badge-blue' });
    if (this.dateTo) badges.push({ label: `To: ${this.dateTo}`, color: 'badge-blue' });
    if (this.filterPriority) badges.push({ label: this.filterPriority, color: 'badge-purple' });
    if (this.filterType) badges.push({ label: this.filterType, color: 'badge-teal' });
    if (this.filterStatus) badges.push({ label: this.filterStatus, color: 'badge-gray' });
    return badges;
  }

  connectedCallback() {
    this.fetchCases();
  }

  get isKanban() {
    return this.viewMode === "kanban";
  }

  get kanbanVariant() {
    return this.viewMode === "kanban" ? "brand" : "border-filled";
  }

  get listVariant() {
    return this.viewMode === "list" ? "brand" : "border-filled";
  }

  async fetchCases() {
    this.showSpinner = true;
    try {
      // Per user request, we might want to fetch everything to allow local switching,
      // but the server-side sorting/pagination logic still needs to know the filters.
      // If we don't re-fetch on statusGroup change, we send null for statusGroup to get more data
      const result = await getCases({
        pageSize: this.pageSize,
        pageNumber: this.pageNumber,
        sortBy: this.sortBy,
        sortDirection: this.sortDirection,
        searchTerm: this.searchTerm,
        dateFrom: this.dateFrom,
        dateTo: this.dateTo,
        statusGroup: null, // Fetch everything to support local switching if requested
        priority: this.filterPriority,
        type: this.filterType
      });
      this.allCases = result.data || [];
      this.totalCount = result.totalRecords || this.allCases.length;
      this.filterCases();
    } catch (error) {
      console.error("fetchCases error", error);
      showError(this, error?.body?.message);
    } finally {
      this.showSpinner = false;
    }
  }

  handleSearch(event) {
    this.searchTerm = event.target.value;
    clearTimeout(this.searchTimeout);
    
    // eslint-disable-next-line @lwc/lwc/no-async-operation
    this.searchTimeout = setTimeout(() => {
        this.pageNumber = 1;
        this.fetchCases();
    }, 500);
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  handleStatusGroupChange(event) {
    this.statusGroup = event.detail.value;
    this.filterStatus = ""; // Reset specific status when group changes
    this.filterCases(); // Local filter, no re-fetch as requested
  }

  handleFilterChange(event) {
    const field = event.target.dataset.name;
    const value = event.target.value;
    
    if (field === 'statusGroup') {
        this.statusGroup = event.target.dataset.value;
        this.filterCases();
    } else {
        this[field] = value;
        this.pageNumber = 1;
        this.fetchCases();
    }
  }

  filterCases() {
    let cases = [...this.allCases];
    
    // Local filtering by status group
    if (this.statusGroup === 'active') {
        cases = cases.filter(c => !['Rejected', 'Not Supported'].includes(c.status));
    } else {
        cases = cases.filter(c => ['Rejected', 'Not Supported'].includes(c.status));
    }

    // Local filtering by specific status if selected
    if (this.filterStatus) {
        cases = cases.filter(c => c.status === this.filterStatus);
    }

    this.filteredCases = cases;
  }

  handleSort(event) {
    this.sortBy = event.detail.field;
    this.sortDirection = event.detail.direction;
    this.fetchCases();
  }

  handlePageChange(event) {
    this.pageNumber = event.detail.pageNumber;
    this.fetchCases();
  }

  showKanban() {
    this.viewMode = "kanban";
  }

  showList() {
    this.viewMode = "list";
  }

  handleRefresh() {
    this.fetchCases();
  }

  handleRowAction(event) {
    const { id } = event.detail;
    this.selectedCase = this.allCases.find((c) => c.id === id);
  }

  closeDetail() {
    this.selectedCase = null;
  }
}
