/**********************************************************************
 * Author           : Hilbert [www.crosscloudpartners.com]
 * Description      : Initial version
 * Test Class       : CcpApiManager
 * Last Modified    : 10/09/2024
 * Modified by      : Hilbert
 *************************************************************************/
public with sharing class CcpApiManager{
    @AuraEnabled
    public static CcpApiData.ContractResult getActiveContract(){
        try{
            CcpApiData.ClientCredential credential = getCredential();
            Map<string, object> bodyM = buildBody(credential, 'getActiveContract', '');
            string jsonBody = JSON.serialize(bodyM);

            ActionBase action = new ActionBase();
            return (CcpApiData.ContractResult)action.execute(CcpApiData.ContractResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
        } catch (AuraHandledException e){
            throw new AuraHandledException(e.getMessage());
        }
    }

    @AuraEnabled
    public static CcpApiData.CasesResult getCases(CcpApiData.CasesQueryRequest request){
        CcpApiData.ClientCredential credential = getCredential();
        Map<String, Object> bodyM = buildBody(credential, 'getCases', request);
        String jsonBody = JSON.serialize(bodyM);

        ActionBase action = new ActionBase();
        return (CcpApiData.CasesResult)action.execute(CcpApiData.CasesResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
    }

    @AuraEnabled
    public static CcpApiData.CaseResult upsertCase(CcpApiData.CaseRequest request){
        CcpApiData.ClientCredential credential = getCredential();
        Map<string, object> bodyM = buildBody(credential, 'upsertCase', request.caseModel);
        request.caseModel.creator = UserInfo.getFirstName() + ' ' + UserInfo.getLastName();
        string jsonBody = JSON.serialize(bodyM);

        ActionBase action = new ActionBase();
        return (CcpApiData.CaseResult)action.execute(CcpApiData.CaseResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
    }

    @AuraEnabled
    public static CcpApiData.CaseResult processCaseAction(CcpApiData.CaseActionRequest request){
        CcpApiData.ClientCredential credential = getCredential();
        Map<string, object> bodyM = buildBody(credential, 'processCaseAction', request.caseActionModel);
        request.caseActionModel.username = UserInfo.getFirstName() + ' ' + UserInfo.getLastName();
        string jsonBody = JSON.serialize(bodyM);

        ActionBase action = new ActionBase();
        return (CcpApiData.CaseResult)action.execute(CcpApiData.CaseResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
    }

    @AuraEnabled
    public static CcpApiData.ClientCommResult createClientComm(CcpApiData.ClientCommRequest request){
        CcpApiData.ClientCredential credential = getCredential();
        Map<string, object> bodyM = buildBody(credential, 'createClientCommunication', request.clientCommModel);
        request.clientCommModel.username = UserInfo.getFirstName() + ' ' + UserInfo.getLastName();
        System.debug('clientCommModel: ' + request.clientCommModel);
        System.debug('request.clientCommModel.username: ' + request.clientCommModel.username);
        System.debug('CcpApiData.ClientCommResult.class: ' + CcpApiData.ClientCommResult.class);
        string jsonBody = JSON.serialize(bodyM);
        System.debug('jsonBody: ' + jsonBody);

        ActionBase action = new ActionBase();
        return (CcpApiData.ClientCommResult)action.execute(CcpApiData.ClientCommResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
    }

    @AuraEnabled
    public static CcpApiData.ClientCommsResult getClientComms(String caseId){
        CcpApiData.ClientCredential credential = getCredential();
        Map<string, object> bodyM = buildBody(credential, 'getClientCommunications', caseId);
        string jsonBody = JSON.serialize(bodyM);

        ActionBase action = new ActionBase();
        return (CcpApiData.ClientCommsResult)action.execute(CcpApiData.ClientCommsResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
    }

    public static String getChart(){
        try{
            CcpApiData.ClientCredential credential = getCredential();
            Map<String, Object> bodyM = buildBody(credential, 'getChart', null);
            String jsonBody = Json.serialize(bodyM);

            ActionBase action = new ActionBase();
            CcpApiData.ChartResult ret = (CcpApiData.ChartResult)action.execute(CcpApiData.ChartResult.class, credential.serviceURL, 'POST', getDefaultHeader(), jsonBody);
            return JSON.serialize(ret.data);
        } catch (AuraHandledException e){
            throw new AuraHandledException(e.getMessage());
        }
    }

    // <----------------------- Internal methods ----------------------->
    private static Map<String, Object> buildBody(CcpApiData.ClientCredential credential, String apiName, Object payload){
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

    private static CcpApiData.ClientCredential getCredential(){
        CcpApiData.ClientCredential result = new CcpApiData.ClientCredential();
        List<Connection_Setting__mdt> connectionL = [SELECT Id, Client_Id__c, Client_Secret_Key__c, Service_URL__c
                                                     FROM Connection_Setting__mdt
                                                     WHERE DeveloperName = 'CCPCaseCreator' AND Is_Active__c = TRUE];
        if (connectionL != null && !connectionL.isEmpty()){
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