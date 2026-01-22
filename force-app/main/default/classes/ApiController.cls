public with sharing class ApiController{
    @AuraEnabled
    public static ApiClass.CasesResult getCases(){
        ApiData.clientCredential credential = getCredential();

        Map<String, Object> bodyM = new Map<String, Object>();
        bodyM.put('apiName', 'getCases');
        bodyM.put('clientId', credential.clientId);
        bodyM.put('clientSecretKey', credential.clientSecretKey);
        String jsonBody = Json.serialize(bodyM);

        ActionBase action = new ActionBase();
        return (ApiClass.CasesResult)action.execute(ApiClass.CasesResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
    }

    private static Map<String, Object> buildBody(ApiData.ClientCredential credential, String apiName, Object payload){
        Map<String, Object> bodyM = new Map<String, Object>();
        bodyM.put('apiName', apiName);
        bodyM.put('clientId', credential.clientId);
        bodyM.put('clientSecretKey', credential.clientSecretKey);
        bodyM.put('payload', payload);
        return bodyM;
    }

    private static Map<String, String> getDefaultHeader(){
        Map<String, String> headerM = new Map<String, String>();
        headerM.put('Content-Type', 'application/json');
        return headerM;
    }

    private static ApiData.ClientCredential getCredential(){
        ApiData.ClientCredential result = new ApiData.ClientCredential();
        List<Connection_Setting__mdt> connectionL = [SELECT Id, Client_Id__c, Client_Secret_Key__c, Service_URL__c
                                                     FROM Connection_Setting__mdt
                                                     WHERE DeveloperName = 'CCPCaseCreator' AND Is_Active__c = TRUE];
        if (connectionL != NULL && !connectionL.isEmpty()){
            for (Connection_Setting__mdt connection : connectionL){
                if (String.IsBlank(result.clientId))
                    result.clientId = connection.Client_Id__c;
                if (String.IsBlank(result.clientSecretKey))
                    result.clientSecretKey = connection.Client_Secret_Key__c;
                if (String.IsBlank(result.serviceURL))
                    result.serviceURL = connection.Service_URL__c;
            }
        }
        return result;
    }

    private virtual class ActionBase extends CalloutActionBase{
        public override CalloutResultBase processError(Type resultType, CalloutResultBase result, String response){
            result = (CalloutResultBase)resultType.newInstance();
            return result;
        }

    }

}

// @AuraEnabled
// public static ApiData.getCaseDetailsResult getCaseDetails(ApiData.caseRequestModel request){
//     ApiData.clientCredential credential = getCredential();
//     Map<String, Object> mapBody = buildBody(credential, 'getCaseDetails', request.filters);
//     String jsonBody = Json.serialize(mapBody);
//     ActionBase action = new ActionBase();
//     return (ApiData.getCaseDetailsResult)action.execute(ApiData.getCaseDetailsResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
// }
// // Jacky - 30 April 2023 - Call getActiveContract method in ApiManager.getActiveContract
// // Hilbert - 21 Oct 2023 - Exception Handling
// @AuraEnabled
// public static ApiData.getContractDetailResult getActiveContract(){
//     try{
//         ApiData.clientCredential credential = getCredential();
//         Map<String, Object> mapBody = buildBody(credential, 'getActiveContract', '');
//         String jsonBody = JSON.serialize(mapBody);
//         System.debug('== jsonBody ==' + jsonBody);
//         ActionBase action = new ActionBase();
//         return (ApiData.getContractDetailResult)action.execute(ApiData.getContractDetailResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
//     } catch (AuraHandledException e){
//         throw new AuraHandledException(e.getMessage());
//     }
// }
// // Hilbert - 21 Oct 2023 - Exception Handling
// public static String getBurndownChart(String chartType){
//     try{
//         ApiData.clientCredential credential = getCredential();
//         Map<String, Object> mapBody = buildBody(credential, 'getBurnoutChart', chartType);
//         String jsonBody = Json.serialize(mapBody);
//         ActionBase action = new ActionBase();
//         ApiData.burndownChartResult ret = (ApiData.burndownChartResult)action.execute(ApiData.burndownChartResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
//         system.debug('ret ' + ret);
//         return JSON.serialize(ret.data);
//     } catch (AuraHandledException e){
//         throw new AuraHandledException(e.getMessage());
//     }
// }
// // Hilbert - 8 Aug 2024 - Get chart data
// public static String getBurnoutChart(){
//     try{
//         ApiData.clientCredential credential = getCredential();
//         Map<String, Object> mapBody = buildBody(credential, 'getBurnoutChart2', '');
//         String jsonBody = Json.serialize(mapBody);
//         ActionBase action = new ActionBase();
//         ApiData.ChartResult ret = (ApiData.ChartResult)action.execute(ApiData.ChartResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
//         system.debug('ret getBurnoutChart getBurnoutChart ' + ret);
//         return JSON.serialize(ret.data);
//     } catch (AuraHandledException e){
//         throw new AuraHandledException(e.getMessage());
//     }
// }
// @AuraEnabled
// public static ApiData.submitCaseResult submitCases(ApiData.submitCaseRequestModel request){
//     ApiData.clientCredential credential = getCredential();
//     Map<String, Object> mapBody = buildBody(credential, 'createCase', request.caseModel);
//     String jsonBody = Json.serialize(mapBody);
//     System.debug('submitCases jsonBody: ' + jsonBody);
//     ActionBase action = new ActionBase();
//     return (ApiData.submitCaseResult)action.execute(ApiData.submitCaseResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
// }
// @AuraEnabled
// public static ApiData.updateCaseResult updateCase(ApiData.updateCaseRequestModel request){
//     ApiData.clientCredential credential = getCredential();
//     Map<String, Object> mapBody = buildBody(credential, 'updateCase', request.caseModel);
//     String jsonBody = Json.serialize(mapBody);
//     ActionBase action = new ActionBase();
//     return (ApiData.updateCaseResult)action.execute(ApiData.updateCaseResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
// }
// @AuraEnabled
// public static ApiData.completeCaseResult completeCase(ApiData.completeCaseRequestModel request){
//     ApiData.clientCredential credential = getCredential();
//     Map<String, Object> mapBody = buildBody(credential, 'completeCase', request.caseModel);
//     String jsonBody = Json.serialize(mapBody);
//     ActionBase action = new ActionBase();
//     return (ApiData.completeCaseResult)action.execute(ApiData.completeCaseResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
// }
// @AuraEnabled
// public static ApiData.approveCaseResult approveCase(ApiData.approveCaseRequestModel request){
//     ApiData.clientCredential credential = getCredential();
//     Map<String, Object> mapBody = buildBody(credential, 'approveCase', request.caseModel);
//     String jsonBody = Json.serialize(mapBody);
//     ActionBase action = new ActionBase();
//     return (ApiData.approveCaseResult)action.execute(ApiData.approveCaseResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
// }
// @AuraEnabled
// public static ApiData.approveCaseResult approveCase(ApiData.approveCaseRequestModel request){
//     ApiData.clientCredential credential = getCredential();
//     Map<String, Object> mapBody = buildBody(credential, 'approveCase', request.caseModel);
//     String jsonBody = Json.serialize(mapBody);
//     ActionBase action = new ActionBase();
//     return (ApiData.approveCaseResult)action.execute(ApiData.approveCaseResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
// }
// @AuraEnabled
// public static ApiData.rejectCaseResult rejectCase(ApiData.rejectCaseRequestModel request){
//     ApiData.clientCredential credential = getCredential();
//     Map<String, Object> mapBody = buildBody(credential, 'rejectCase', request.caseModel);
//     String jsonBody = Json.serialize(mapBody);
//     ActionBase action = new ActionBase();
//     return (ApiData.rejectCaseResult)action.execute(ApiData.rejectCaseResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
// }
// @AuraEnabled
// public static ApiData.createClientCommunicationResult createClientCommunication(ApiData.createClientCommunicationRequestModel request){
//     ApiData.clientCredential credential = getCredential();
//     System.debug('createClientCommunicationResult: ' + request);
//     Map<String, Object> mapBody = buildBody(credential, 'createClientCommunication', request.clientCommunication);
//     request.clientCommunication.userName = UserInfo.getFirstName() + ' ' + UserInfo.getLastName();
//     String jsonBody = Json.serialize(mapBody);
//     system.debug('createClientCommunication body:' + jsonBody);
//     ActionBase action = new ActionBase();
//     return (ApiData.createClientCommunicationResult)action.execute(ApiData.createClientCommunicationResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
// }