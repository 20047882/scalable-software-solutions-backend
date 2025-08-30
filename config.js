const { CosmosClient } = require("@azure/cosmos");

const config = {
    endpoint: "https://video-sharing-application-db.documents.azure.com:443/",
    key: "VyFhZWyb27i1PTOp2VK2lhdiCrUujIqUpkyuC00iKYg62evAcrA0dCAMOMFd16LTlM48kuQxIWh7ACDbDfIwUA==",
    databaseId: "video-sharing-application",
    containers: {
        users: "users",
        videos: "videos",
        comments: "comments",
        interactions: "interactions",
        stats: "videostats"
    }
};

const client = new CosmosClient({ endpoint: config.endpoint, key: config.key });

module.exports = { client, config };
