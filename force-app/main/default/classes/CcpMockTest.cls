global with sharing class CcpMockTest implements HttpCalloutMock{
    public Boolean isError = false;
    global HTTPResponse respond(HTTPRequest req){
        Map<String, Object> bodyM = (Map<String, Object>)JSON.deserializeUntyped(req.getBody());
        String apiName = (String) bodyM.get('apiName');
        MockDataFactory mockDataFactory = new MockDataFactory();
        HttpResponse res;

        switch  on apiName{
            when 'getActiveContract'{
                res = mockDataFactory.getContractResponse(req, isError);
            }
            when 'getChart'{
                res = mockDataFactory.getChartResponse(req, isError);
            }
            when 'getCases'{
                res = mockDataFactory.getCasesResponse(req, isError);
            }
            when 'upsertCase'{
                res = mockDataFactory.upsertCaseResponse(req, isError);
            }
            when 'processCaseAction'{
                res = mockDataFactory.processCaseActionResponse(req, isError);
            }
            when 'getClientCommunications'{
                res = mockDataFactory.getClientCommsResponse(req, isError);
            }
            when 'createClientCommunication'{
                res = mockDataFactory.createClientCommResponse(req, isError);
            }
        }
        return res;
    }

    public class MockDataFactory{
        public HTTPResponse getContractResponse(HTTPRequest req, Boolean isError){
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');

            CcpApiData.ContractModel cm = createContractModel();

            CcpApiData.ContractResult result = new CcpApiData.ContractResult();
            result.status = '200';
            result.success = true;
            result.data = cm;

            res.setBody(JSON.serialize(result));
            res.setStatusCode(isError ? 400 : 200);
            return res;
        }

        public HTTPResponse getCasesResponse(HTTPRequest req, boolean isError){
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            CcpApiData.CaseModel cm = createCaseModel();
            List<CcpApiData.CaseModel> cmL = new List<CcpApiData.CaseModel>{ cm };

            CcpApiData.CasesResult result = new CcpApiData.CasesResult();
            result.status = '200';
            result.success = true;
            result.data = cmL;

            res.setBody(JSON.serialize(result));
            res.setStatusCode(isError ? 400 : 200);
            return res;
        }

        public HTTPResponse upsertCaseResponse(HTTPRequest req, boolean isError){
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            CcpApiData.CaseModel cm = createCaseModel();

            CcpApiData.CaseResult result = new CcpApiData.CaseResult();
            result.status = '200';
            result.success = true;
            result.data = JSON.serialize(cm);

            res.setBody(JSON.serialize(result));
            res.setStatusCode(isError ? 400 : 200);
            return res;
        }

        public HTTPResponse processCaseActionResponse(HTTPRequest req, boolean isError){
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');

            CcpApiData.CaseResult result = new CcpApiData.CaseResult();
            result.status = '200';
            result.success = true;
            result.data = 'true';

            res.setBody(JSON.serialize(result));
            res.setStatusCode(isError ? 400 : 200);
            return res;
        }

        public HTTPResponse getClientCommsResponse(HTTPRequest req, boolean isError){
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            CcpApiData.ClientCommModel ccm = createClientCommModel();
            List<CcpApiData.ClientCommModel> ccmL = new List<CcpApiData.ClientCommModel>{ ccm };

            CcpApiData.ClientCommsResult result = new CcpApiData.ClientCommsResult();
            result.status = '200';
            result.success = true;
            result.data = ccmL;

            res.setBody(JSON.serialize(result));
            res.setStatusCode(isError ? 400 : 200);
            return res;
        }

        public HTTPResponse createClientCommResponse(HTTPRequest req, boolean isError){
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            CcpApiData.ClientCommModel ccm = createClientCommModel();

            CcpApiData.ClientCommResult result = new CcpApiData.ClientCommResult();
            result.status = '200';
            result.success = true;
            result.data = ccm;

            res.setBody(JSON.serialize(result));
            res.setStatusCode(isError ? 400 : 200);
            return res;
        }

        public HTTPResponse getChartResponse(HTTPRequest req, boolean isError){
            HttpResponse res = new HttpResponse();
            res.setHeader('Content-Type', 'application/json');
            CcpApiData.ChartModel cm = createChartModel();

            CcpApiData.ChartResult result = new CcpApiData.ChartResult();
            result.status = '200';
            result.success = true;
            result.data = new Map<String, CcpApiData.ChartModel>{ 'week' => cm };

            res.setBody(JSON.serialize(result));
            res.setStatusCode(isError ? 400 : 200);
            return res;
        }

        // <----------------------- Create model methods ----------------------->
        public CcpApiData.ContractModel createContractModel(){
            CcpApiData.ContractModel cm = new CcpApiData.ContractModel();
            cm.id = '0000x000000AAA0AAO';
            cm.contractNumber = '00000001';
            cm.remSpHrs = 1.00;
            cm.endD = Date.newInstance(2024, 1, 1);
            cm.startD = Date.newInstance(2023, 1, 1);
            cm.term = 12;
            cm.status = 'Activated';
            cm.type = 'Prepaid Contract';
            return cm;
        }

        public CcpApiData.CaseModel createCaseModel(){
            CcpApiData.CaseModel cm = new CcpApiData.CaseModel();
            cm.id = 'caseId';
            cm.caseNumber = 'caseNumber';
            cm.type = 'Tranning';
            cm.creator = 'Creator name';
            cm.subject = 'subject';
            cm.description = 'description';
            cm.prior = 'Low';
            cm.status = 'New';
            cm.actualSpHrs = 1;
            cm.estHrs = 3;
            cm.estStatus = 'Approved';
            cm.createdDate = Datetime.now().addDays(-1);
            cm.fileL = new List<CcpApiData.FileModel>();
            cm.clientCommModelL = new List<CcpApiData.ClientCommModel>();

            CcpApiData.FileModel fm = createFileModel();
            cm.fileL.add(fm);

            CcpApiData.ClientCommModel ccm = createClientCommModel();
            ccm.fileModel = fm;
            cm.clientCommModelL.add(ccm);

            return cm;
        }

        public CcpApiData.CaseActionModel createCaseActionModel(){
            CcpApiData.CaseActionModel cam = new CcpApiData.CaseActionModel();
            cam.caseId = 'caseId';
            cam.actionType = 'estimation';
            cam.action = 'Reject';
            cam.reason = 'Reason for rejecting the estimation';
            cam.username = 'Client name';
            return cam;
        }

        public CcpApiData.FileModel createFileModel(){
            CcpApiData.FileModel fm = new CcpApiData.FileModel();
            fm.pathOnClient = 'test path';
            fm.title = 'test title';
            fm.versionData = Blob.valueOf('test verson data');
            fm.size = 'test size';
            return fm;
        }

        public CcpApiData.ClientCommModel createClientCommModel(){
            CcpApiData.ClientCommModel ccm = new CcpApiData.ClientCommModel();
            ccm.id = 'clientCommunicationId';
            ccm.caseId = 'caseId';
            ccm.answer = 'answer';
            ccm.question = 'question';
            ccm.attachmentLink = 'attachmentLink';
            ccm.username = 'Client name';
            ccm.type = 'Support Agent';
            ccm.createdDate = Datetime.now().addDays(-1);
            return ccm;
        }

        public CcpApiData.ChartModel createChartModel(){
            CcpApiData.ChartModel cm = new CcpApiData.ChartModel();
            cm.labelL = new list<String>{ 'test chart' };
            cm.forecastL = new list<Double>{ 6 };
            cm.actualL = new list<Double>{ 3 };
            cm.remL = new list<Double>{ 3 };
            return cm;
        }

    }

}