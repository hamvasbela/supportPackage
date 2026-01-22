@isTest
public with sharing class CcpCaseControllerTest{
    @isTest
    static void getCasesTest(){
        Test.startTest();
        CcpMockTest mockTest = new CcpMockTest();
        Test.setMock(HttpCalloutMock.class, mockTest);
        List<CcpApiData.CaseModel> caseModels = CcpCaseController.getCases();
        System.assertEquals(1, caseModels.size(), 'Case list should have 1 record');
        System.assertEquals('Low', caseModels.get(0).prior, 'Priority should be low');
        System.assertEquals('New', caseModels.get(0).status, 'Status should be new');
        Test.stopTest();
    }

    @isTest
    static void upsertCaseTest(){
        Test.startTest();
        CcpMockTest mockTest = new CcpMockTest();
        CcpMockTest.MockDataFactory mockDataFactory = new CcpMockTest.MockDataFactory();
        Test.setMock(HttpCalloutMock.class, mockTest);
        CcpApiData.CaseModel caseModel = mockDataFactory.createCaseModel();
        String result = CcpCaseController.upsertCase(JSON.serialize(caseModel));
        System.assertEquals(false, String.isBlank(result), 'Result should not be blank');
        Test.stopTest();
    }

    @isTest
    static void processCaseActionTest(){
        Test.startTest();
        CcpMockTest mockTest = new CcpMockTest();
        CcpMockTest.MockDataFactory mockDataFactory = new CcpMockTest.MockDataFactory();
        Test.setMock(HttpCalloutMock.class, mockTest);
        CcpApiData.CaseActionModel caseActionModel = mockDataFactory.createCaseActionModel();
        String result = CcpCaseController.processCaseAction(JSON.serialize(caseActionModel));
        System.assertEquals('true', result, 'Result should be true');
        Test.stopTest();
    }

    @isTest
    static void getClientCommsTest(){
        Test.startTest();
        CcpMockTest mockTest = new CcpMockTest();
        Test.setMock(HttpCalloutMock.class, mockTest);
        List<CcpApiData.ClientCommModel> clientCommModelL = CcpCaseController.getClientComms('caseId');
        System.assertEquals(1, clientCommModelL.size(), 'Client Communication list should have 1 record');
        Test.stopTest();
    }

    @isTest
    static void createClientCommTest(){
        Test.startTest();
        CcpMockTest mockTest = new CcpMockTest();
        CcpMockTest.MockDataFactory mockDataFactory = new CcpMockTest.MockDataFactory();
        Test.setMock(HttpCalloutMock.class, mockTest);
        CcpApiData.ClientCommModel clientCommModel = mockDataFactory.createClientCommModel();
        CcpApiData.ClientCommModel result = CcpCaseController.createClientComm(JSON.serialize(clientCommModel));
        System.assertEquals('clientCommunicationId', result.id, 'Client Communication should be clientCommunicationId');
        Test.stopTest();
    }

}