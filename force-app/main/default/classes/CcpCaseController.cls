public with sharing class CcpCaseController{
    @AuraEnabled
    public static CcpApiData.CasesResult getCases(Integer pageSize, Integer pageNumber, String sortBy, String sortDirection, String searchTerm, Date dateFrom, Date dateTo, String statusGroup, String priority, String type){
        CcpApiData.CasesQueryRequest request = new CcpApiData.CasesQueryRequest();
        request.pageSize = pageSize;
        request.pageNumber = pageNumber;
        request.sortBy = sortBy;
        request.sortDirection = sortDirection;
        request.searchTerm = searchTerm;
        request.dateFrom = dateFrom;
        request.dateTo = dateTo;
        request.statusGroup = statusGroup;
        request.priority = priority;
        request.type = type;
        
        CcpApiData.CasesResult result = CcpApiManager.getCases(request);
        System.debug('getCases result: ' + result);
        return result;
    }

    @AuraEnabled
    public static String upsertCase(String requestStr){
        CcpApiData.CaseModel caseModel = (CcpApiData.CaseModel)JSON.deserialize(requestStr, CcpApiData.CaseModel.class);
        CcpApiData.CaseRequest request = new CcpApiData.CaseRequest();
        request.caseModel = caseModel;
        CcpApiData.CaseResult result = CcpApiManager.upsertCase(request);
        System.debug('upsertCase result: ' + result);
        return result.data;
    }

    @AuraEnabled
    public static String processCaseAction(String requestStr){
        CcpApiData.CaseActionModel caseActionModel = (CcpApiData.CaseActionModel)JSON.deserialize(requestStr, CcpApiData.CaseActionModel.class);
        CcpApiData.CaseActionRequest request = new CcpApiData.CaseActionRequest();
        request.caseActionModel = caseActionModel;
        CcpApiData.CaseResult result = CcpApiManager.processCaseAction(request);
        System.debug('processCaseAction result: ' + result);
        return result.data;
    }

    @AuraEnabled
    public static List<CcpApiData.ClientCommModel> getClientComms(String caseId){
        CcpApiData.ClientCommsResult result = CcpApiManager.getClientComms(caseId);
        System.debug('getClientComms result: ' + result);
        return result.data;
    }

    @AuraEnabled
    public static CcpApiData.ClientCommModel createClientComm(string requestStr){
        CcpApiData.ClientCommModel clientCommModel = (CcpApiData.ClientCommModel)JSON.deserialize(requestStr, CcpApiData.ClientCommModel.class);
        CcpApiData.ClientCommRequest request = new CcpApiData.ClientCommRequest();
        request.clientCommModel = clientCommModel;
        CcpApiData.ClientCommResult result = CcpApiManager.createClientComm(request);
        System.debug('createClientComm result: ' + result);
        return result.data;
    }

    @AuraEnabled
    public static String updateCaseStatus(String caseId, String status){
        // Create a minimal CaseModel to update just the status
        CcpApiData.CaseModel caseModel = new CcpApiData.CaseModel();
        caseModel.id = caseId;
        caseModel.status = status;
        
        CcpApiData.CaseRequest request = new CcpApiData.CaseRequest();
        request.caseModel = caseModel;
        
        // Reuse upsertCase logic from Manager
        CcpApiData.CaseResult result = CcpApiManager.upsertCase(request);
        System.debug('updateCaseStatus result: ' + result);
        return result.data;
    }

}