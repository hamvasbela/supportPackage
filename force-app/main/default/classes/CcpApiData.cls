public with sharing class CcpApiData{
    // Client Credential
    public virtual class ClientCredential{
        @AuraEnabled
        public String clientId{ get; set; }

        @AuraEnabled
        public String clientSecretKey{ get; set; }

        @AuraEnabled
        public String serviceURL{ get; set; }

    }

    // Start: Case
    public virtual class CaseModel{
        @AuraEnabled
        public String id{ get; set; }

        @AuraEnabled
        public String caseNumber{ get; set; }

        @AuraEnabled
        public String type{ get; set; }

        @AuraEnabled
        public String creator{ get; set; }

        @AuraEnabled
        public String subject{ get; set; }

        @AuraEnabled
        public String description{ get; set; }

        @AuraEnabled
        public String prior{ get; set; }

        @AuraEnabled
        public String status{ get; set; }

        @AuraEnabled
        public Decimal actualSpHrs{ get; set; }

        @AuraEnabled
        public Decimal estHrs{ get; set; }

        @AuraEnabled
        public String estStatus{ get; set; }

        @AuraEnabled
        public Datetime createdDate{ get; set; }

        @AuraEnabled
        public List<FileModel> fileL{ get; set; }

        @AuraEnabled
        public List<ClientCommModel> clientCommModelL{ get; set; }

    }

    public class CaseActionModel{
        @AuraEnabled
        public String caseId{ get; set; }

        @AuraEnabled
        public String actionType{ get; set; }

        @AuraEnabled
        public String action{ get; set; }

        @AuraEnabled
        public String reason{ get; set; }

        @AuraEnabled
        public String username{ get; set; }

    }

    public class CaseRequest{
        @AuraEnabled
        public CaseModel caseModel{ get; set; }

    }

    public class CasesQueryRequest{
        @AuraEnabled
        public Integer pageSize{ get; set; }

        @AuraEnabled
        public Integer pageNumber{ get; set; }

        @AuraEnabled
        public String sortBy{ get; set; }

        @AuraEnabled
        public String sortDirection{ get; set; }

        @AuraEnabled
        public String searchTerm{ get; set; }

        @AuraEnabled
        public Date dateFrom{ get; set; }

        @AuraEnabled
        public Date dateTo{ get; set; }

        @AuraEnabled
        public String statusGroup{ get; set; }

        @AuraEnabled
        public String priority{ get; set; }

        @AuraEnabled
        public String type{ get; set; }
    }

    public class CaseActionRequest{
        @AuraEnabled
        public CaseActionModel caseActionModel{ get; set; }

    }

    public class CaseResult extends CalloutResultBase{
        @AuraEnabled
        public String data{ get; set; }

    }

    public class CasesResult extends CalloutResultBase{
        @AuraEnabled
        public List<CaseModel> data{ get; set; }

        @AuraEnabled
        public Integer totalRecords{ get; set; }

    }

    public class CaseDetailsResult extends CalloutResultBase{
        @AuraEnabled
        public CaseModel data{ get; set; }

    }

    // End: Case
    // Start: Contract
    public virtual class ContractModel{
        @AuraEnabled
        public String id{ get; set; }

        @AuraEnabled
        public String contractNumber{ get; set; }

        @AuraEnabled
        public Decimal remSpHrs{ get; set; }

        @AuraEnabled
        public Date endD{ get; set; }

        @AuraEnabled
        public Date startD{ get; set; }

        @AuraEnabled
        public Decimal term{ get; set; }

        @AuraEnabled
        public String status{ get; set; }

        @AuraEnabled
        public String type{ get; set; }

        @AuraEnabled
        public Integer thresDay{ get; set; }

        @AuraEnabled
        public Integer thresHour{ get; set; }

    }

    public class ContractResult extends CalloutResultBase{
        @AuraEnabled
        public ContractModel data{ get; set; }

    }

    // End: Contract
    // Start: Client Communication
    public class ClientCommModel{
        @AuraEnabled
        public String id{ get; set; }

        @AuraEnabled
        public String caseId{ get; set; }

        @AuraEnabled
        public String question{ get; set; }

        @AuraEnabled
        public String answer{ get; set; }

        @AuraEnabled
        public String attachmentLink{ get; set; }

        @AuraEnabled
        public String username{ get; set; }

        @AuraEnabled
        public String type{ get; set; }

        @AuraEnabled
        public DateTime createdDate{ get; set; }

        @AuraEnabled
        public FileModel fileModel{ get; set; }

    }

    public class ClientCommRequest{
        @AuraEnabled
        public ClientCommModel clientCommModel{ get; set; }

    }

    public class ClientCommResult extends CalloutResultBase{
        @AuraEnabled
        public ClientCommModel data{ get; set; }

    }

    public class ClientCommsResult extends CalloutResultBase{
        @AuraEnabled
        public List<ClientCommModel> data{ get; set; }

    }

    // End: Client Communication
    // Start: File
    public virtual class FileModel{
        @AuraEnabled
        public String pathOnClient{ get; set; }

        @AuraEnabled
        public String title{ get; set; }

        @AuraEnabled
        public Blob versionData{ get; set; }

        @AuraEnabled
        public String size{ get; set; }

        @AuraEnabled
        public String publicLink{ get; set; }

    }

    // End: File
    // Start: Chart
    public class ChartModel{
        public List<String> labelL;
        public List<Double> forecastL;
        public List<Double> actualL;
        public List<Double> remL;
    }

    public class ChartResult extends CalloutResultBase{
        public Map<String, ChartModel> data;

    }

    // End: Chart
}