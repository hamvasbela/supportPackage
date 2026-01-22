public without sharing class CcpContractController{
    @AuraEnabled
    public static CcpApiData.ContractModel getContract(){
        CcpApiData.ContractResult result = CcpApiManager.getActiveContract();
        return result.data;
    }

    @AuraEnabled
    public static String getChart(){
        String result = CcpApiManager.getChart();
        if (result != 'null')
            return result;
        else
            return null;
    }

    @AuraEnabled
    public static String getOrgAndUserInfo(){
        String orgId = '';
        try{
            // get orgId
            orgId = String.valueOf(UserInfo.getOrganizationId());
            // get user info
            String uEmail = UserInfo.getUserEmail();
            String uFirstname = UserInfo.getFirstName();
            String uLastname = UserInfo.getLastName();

            // create object and return it
            OrgInformation orgInfo = new OrgInformation(orgId, uEmail, uFirstname, uLastname);

            return JSON.serialize(orgInfo);
        } catch (Exception e){
            throw new AuraHandledException(e.getMessage());
        }
    }

    private class OrgInformation{
        private String orgId{ get; set; }

        private String uEmail{ get; set; }

        private String uFirstname{ get; set; }

        private String uLastname{ get; set; }

        private OrgInformation(String orgId, String uEmail, String uFirstname, String uLastname){
            this.orgId = orgId;
            this.uEmail = uEmail;
            this.uFirstname = uFirstname;
            this.uLastname = uLastname;
        }

    }

}