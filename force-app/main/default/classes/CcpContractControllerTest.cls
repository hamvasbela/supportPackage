@isTest
public with sharing class CcpContractControllerTest{
    @isTest
    static void getContractTest(){
        Test.startTest();
        CcpMockTest mockTest = new CcpMockTest();
        mockTest.isError = false;
        Test.setMock(HttpCalloutMock.class, mockTest);
        CcpApiData.ContractModel result = CcpContractController.getContract();
        Test.stopTest();
    }

    @isTest
    static void getChartTest(){
        Test.startTest();
        CcpMockTest mockTest = new CcpMockTest();
        Test.setMock(HttpCalloutMock.class, mockTest);
        String result = CcpContractController.getChart();
        System.assertEquals(false, String.isBlank(result), 'Result should not be blank');
        Test.stopTest();
    }

    @isTest
    static void getContractWithErrTest(){
        Test.startTest();
        CcpMockTest mockTest = new CcpMockTest();
        mockTest.isError = true;
        Test.setMock(HttpCalloutMock.class, mockTest);
        CcpApiData.ContractModel resultWithErr = CcpContractController.getContract();
        Test.stopTest();
    }

    @isTest
    static void getOrgAndUserInfoTest(){
        Test.startTest();
        String result = CcpContractController.getOrgAndUserInfo();
        Test.stopTest();
        System.assertEquals(false, String.isBlank(result), 'Result should not be blank');
    }

}