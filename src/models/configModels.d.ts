/* Created by scripts/generate_models.sh */

/**
 *
 *         The external hostname that clients can use to reach this NOMAD installation.
 *
 */
export type ApiHost = string;
/**
 *
 *         The port used to expose the NOMAD app and api to clients.
 *
 */
export type ApiPort = string | number;
/**
 *
 *         The base path prefix for the NOMAD app and api.
 *
 */
export type ApiBasePath = string;
/**
 *
 *         A secret that is used to issue download and other tokens.
 *
 */
export type ApiSecret = string;
/**
 *
 *         The mode to run NOMAD in, defaults to production mode. Affects the security features and you should only run NOMAD in development mode if the instance is not publicly available.
 *
 */
export type ModeEnum = "production" | "development";
/**
 *
 *         If the NOMAD app is run with gunicorn as process manager, this timeout (in s) is passed
 *         and worker processes will be restarted, if they do not respond in time.
 *
 */
export type ApiTimeout = number;
/**
 *
 *         Set to `True`, if external clients are using *SSL* to connect to this installation.
 *         Requires to setup a reverse-proxy (e.g. the one used in the docker-compose
 *         based installation) that handles the *SSL* encryption.
 *
 */
export type Https = boolean;
/**
 *
 *         Set to `True`, if upload curl commands should suggest the use of SSL for file
 *         uploads. This can be configured independently of `https` to suggest large file
 *         via regular HTTP.
 *
 */
export type HttpsUpload = boolean;
/**
 *
 *         The admin user `user_id`. All users are treated the same; there are no
 *         particular authorization information attached to user accounts. However, the
 *         API will grant the user with the given `user_id` more rights, e.g. using the
 *         `admin` owner setting in accessing data.
 *
 */
export type AdminUserId = string;
/**
 *
 *             This enables links to the given *encyclopedia* installation in the UI.
 *
 */
export type EncyclopediaBase = string;
/**
 * If true, the app will serve the optimade API.
 */
export type OptimadeEnabled = boolean;
/**
 * If true the app will serve the DCAT API.
 */
export type DcatEnabled = boolean;
/**
 * If true the app will serve the h5grove API.
 */
export type H5GroveEnabled = boolean;
/**
 *
 *         The log level that controls console logging for all NOMAD services (app, worker, north).
 *         The level is given in Python `logging` log level numbers.
 *
 */
export type ConsoleLogLevel = number | string;
/**
 *
 *         The log level that controls action logging for all NOMAD Actions.
 *         The level is given in Python `logging` log level numbers.
 *         Note: Users will be able to view these logs via the UI.
 *
 */
export type ActionsLogLevel = number | string;
/**
 *
 *         The maximum allowed unpublished uploads per user. If a user exceeds this
 *         amount, the user cannot add more uploads.
 *
 */
export type UploadLimit = number;
/**
 *
 *         By default, text raw-files are interpreted with utf-8 encoding. If this fails,
 *         the actual encoding is guessed. With this setting, we force to assume iso-8859-1
 *         encoding, if a file is not decodable with utf-8.
 *
 */
export type ForceRawFileDecoding = boolean;
/**
 *
 *         There is an inherent limit in page-based pagination with Elasticsearch. If you
 *         increased this limit with your Elasticsearch, you can also adopt this setting
 *         accordingly, changing the maximum amount of entries that can be paginated with
 *         page-base pagination.
 *
 *         Page-after-value-based pagination is independent and can be used without limitations.
 *
 */
export type MaxEntryDownload = number;
/**
 * The maximum amount of entries metadata that can be downloaded.
 */
export type MaxEntryMetadataDownload = number;
/**
 *
 *         Value that is used in `results` section Enum fields (e.g. system type, spacegroup, etc.)
 *         to indicate that the value could not be determined.
 *
 */
export type UnavailableValue = string;
/**
 *
 *         Maximum expiration time for an app token in seconds. Requests with a higher value
 *         will be declined.
 *
 */
export type AppTokenMaxExpiresIn = number;
/**
 *
 *         Used for the max_age cache-control directive on statically served html, js, css
 *         resources.
 *
 */
export type HtmlResourceHttpMaxAge = number;
/**
 *
 *         Used for the max_age cache-control directive on statically served image
 *         resources.
 *
 */
export type ImageResourceHttpMaxAge = number;
/**
 * If true, the GUI will show a search for groups as upload members.
 */
export type UploadMembersGroupSearchEnabled = boolean;
/**
 * If true, all queries to the /entries/query API endpoint will be logged.
 */
export type LogApiQueries = boolean;
/**
 *
 *             If True, all API requests require authentication (=users must be logged in).
 *             If false, unauthenticated users can still perform actions as defined by
 *             `unauthenticated_user_scopes`.
 *
 */
export type RequireAuthentication = boolean;
/**
 *
 *             If True, any users that are not specified in `auth.authorized_users` are
 *             rejected access with an HTTP 403 response code. Multiple NOMAD deployments may
 *             share the same keycloak instance, and users can thus be authenticated
 *             correctly, without having authorization to access the deployment. If False,
 *             unauthorized users can still perform actions as defined by
 *             `unathorized_user_scopes`.
 *
 */
export type RejectUnauthorizedUsers = boolean;
/**
 *
 *             A list of usernames or user account emails that are authorized to access this
 *             NOMAD deployment. If not specified, all users recognized by the Keycloak
 *             instance are allowed.
 *
 */
export type AuthorizedUsers = string[];
/**
 *
 *         List of included options. Supports glob/wildcard syntax.
 *
 */
export type Include = string[];
/**
 *
 *         List of excluded options. Supports glob/wildcard syntax. Has higher precedence than include.
 *
 */
export type Exclude = string[];
/**
 * Number of days to keep expired and revoked tokens before cleanup.
 */
export type PatPruningTime = number;
/**
 * Max token lifetime in days. None allows infinite lifetime.
 */
export type PatMaxLifetime = number;
/**
 * Max number of active tokens (not expired/revoked) for each user.
 */
export type PatMaxActivePerUser = number;
/**
 * The NOMAD version string.
 */
export type Version = string;
/**
 * The source-code commit that this installation's NOMAD version is build from.
 */
export type Commit = string;
/**
 * Human-friendly name of this nomad deployment.
 */
export type Deployment = string;
/**
 * The NOMAD deployment's url. If not explicitly set, will default to the (api url) read from the configuration.
 */
export type DeploymentUrl = string;
/**
 *
 *         An additional log-stash data key-value pair added to all logs. Can be used
 *         to differentiate deployments when analyzing logs.
 *
 */
export type Label = string;
/**
 *
 *         Name for the service that is added to all logs. Depending on how NOMAD is
 *         installed, services get a name (app, worker, north) automatically.
 *
 */
export type Service = string;
/**
 * Web-site title for the NOMAD UI.
 */
export type Name = string;
/**
 * Description of the NOMAD deployment. Shown at the GUI homepage.
 */
export type Description = string;
/**
 * Provider homepage.
 */
export type Homepage = string;
/**
 * URL of the NOMAD source-code repository.
 */
export type SourceUrl = string;
/**
 * Email of the NOMAD deployment maintainer.
 */
export type MaintainerEmail = string;
/**
 * The title of the link.
 */
export type Title = string;
/**
 * The URL of the link.
 */
export type Url = string;
/**
 * A list of links to be displayed in the footer.
 */
export type FooterLinks = FooterLink[];
/**
 *
 *         The URL where the documentation for this deployment is hosted. If not
 *         set, it defaults to the official NOMAD documentation for the installed
 *         version, i.e. `https://docs.nomad-lab.eu/<version>` for release
 *         versions like `1.4.3`, and the stable documentation at
 *         `https://docs.nomad-lab.eu` otherwise.
 *
 */
export type Url3 = string;
/**
 * Set to `True` to indicate that this deployment is a NOMAD Oasis.
 */
export type IsOasis = boolean;
/**
 * Use `auth.authorized_users` instead.
 *         Previously it would also imply `require_authentication=True`,
 *         use `auth.require_authentication` instead.
 *
 */
export type AllowedUsers = string[];
/**
 *
 *         Set to True to use the central user-management. Typically the NOMAD backend is
 *         using the configured `keycloak` to access user data. With this, the backend will
 *         use the API of the central NOMAD (`central_nomad_deployment_url`) instead.
 *
 */
export type UsesCentralUserManagement = boolean;
/**
 *
 *         The URL of the API of the NOMAD deployment that is considered the *central* NOMAD.
 *
 */
export type CentralNomadDeploymentUrl = string;
/**
 *
 *         The URL of the terms of service.
 *
 */
export type TermsOfServiceUrl = string;
/**
 * Use `auth.require_authentication` instead.
 */
export type RequireAuthentication1 = boolean;
/**
 *
 *         Enables or disables the NORTH API and UI views. This is independent of
 *         whether you run a jupyter hub or not.
 *
 */
export type Enabled = boolean;
/**
 *
 *         Overwrites the default hostname that can be used from within a north container
 *         to reach the host system.
 *
 *         Typically has to be set for non Linux hosts. Set this to `host.docker.internal`
 *         on windows/macos.
 *
 */
export type HubConnectIp = string;
/**
 *
 *     This setting is forwarded to jupyterhub; refer to the jupyterhub
 *     [documentation](https://jupyterhub.readthedocs.io/en/stable/api/app.html#).
 *
 */
export type HubConnectUrl = string;
/**
 *
 *     This setting is forwarded to jupyterhub; refer to the jupyterhub
 *     [documentation](https://jupyterhub.readthedocs.io/en/stable/api/app.html#).
 *
 */
export type HubIp = string;
/**
 *
 *     This setting is forwarded to jupyterhub; refer to the jupyterhub
 *     [documentation](https://jupyterhub.readthedocs.io/en/stable/api/app.html#).
 *
 */
export type DockerNetwork = string;
/**
 *
 *         The internal host name that NOMAD services use to connect to the jupyterhub API.
 *
 */
export type HubHost = string;
/**
 *
 *         The internal port that NOMAD services use to connect to the jupyterhub API.
 *
 */
export type HubPort = number | string;
/**
 *
 *     This setting is forwarded to jupyterhub; refer to the jupyterhub
 *     [documentation](https://jupyterhub.readthedocs.io/en/stable/api/app.html#).
 *
 */
export type JupyterhubCryptKey = string;
/**
 * The NOMAD app host name that spawned containers use.
 */
export type NomadHost = string;
/**
 * Enable windows OS hacks.
 */
export type Windows = boolean;
/**
 * All tools are run with an access token for the NOMAD api in the NOMAD_CLIENT_ACCESS_TOKEN environment variable. This token will be automatically used by the nomad-lab Python package, e.g. if you use the ArchiveQuery to access data. This option sets the amount of seconds that this token is valid for.
 */
export type NomadAccessTokenExpiryTime = number;
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include1 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude1 = string[];
/**
 * A display name for the tool, e.g. shown in the NOMAD GUI.
 */
export type DisplayName = string;
/**
 * A short description of the tool, e.g. shown in the NOMAD GUI.
 */
export type ShortDescription = string;
/**
 * A description of the tool, e.g. shown in the NOMAD GUI.
 */
export type Description1 = string;
/**
 * The docker image (incl. tags) to use for the tool.
 */
export type Image = string;
/**
 * The container cmd that is passed to the spawner.
 */
export type Cmd = string;
/**
 * The image pull policy used in k8s deployments.
 */
export type ImagePullPolicy = string;
/**
 * Whether the tool needs to run in privileged mode.
 */
export type Privileged = boolean;
/**
 * Whether the tool runs with seccomp=unconfined.
 */
export type SeccompUnconfined = boolean;
/**
 * Whether the tool is provided access to available GPU resources.
 */
export type UseGpu = boolean;
/**
 * An optional path prefix that is added to the container URL to reach the tool, e.g. "/lab" for jupyterlab.
 */
export type DefaultUrl = string;
/**
 * An optional path prefix that is added to the container URL to reach the files, e.g. "lab/tree" for jupyterlab.
 */
export type PathPrefix = string;
/**
 * Whether the tool supports a path to a file or directory. This also enables tools to be launched from files in the NOMAD UI.
 */
export type WithPath = boolean;
/**
 * The file extensions of files that this tool should be launchable for.
 */
export type FileExtensions = string[];
/**
 * The path in the container where uploads and work directories will be mounted, e.g. /home/jovyan for Jupyter containers.
 */
export type MountPath = string;
/**
 * A URL to an icon that is used to represent the tool in the NOMAD UI.
 */
export type Icon = string;
export type Name1 = string;
export type Email = string;
/**
 * The maintainers of the tool.
 */
export type Maintainer = NORTHToolMaintainer[];
export type HostPath = string;
export type Bind = string;
export type ReadMode = "ro" | "rw";
/**
 * Additional mounts to be added to tool containers.
 */
export type ExternalMounts = NORTHExternalMount[];
/**
 *
 *         A secret token shared between NOMAD and the NORTH jupyterhub.
 *         This needs to be the token of an admin service.
 */
export type HubServiceApiToken = string;
/**
 * Internal temporary filesystem path used during processing.
 */
export type Tmp = string;
/**
 * Internal path used for staging uploads before they are processed.
 */
export type Staging = string;
/**
 * External/absolute path to staging storage. If None, derived from working_directory.
 */
export type StagingExternal = string;
/**
 * Internal path where public files (e.g. published uploads) are stored.
 */
export type Public = string;
/**
 * External/absolute path to the public storage. If None, derived from working_directory.
 */
export type PublicExternal = string;
/**
 * Internal base path for NORTH user home directories.
 */
export type NorthHome = string;
/**
 * External/absolute path for NORTH user home directories. If None, derived from working_directory.
 */
export type NorthHomeExternal = string;
/**
 *
 *         This can be used to mount external folders with already existing user data for every user's work folder in the North tools. For example, if you already store user's data files under their own folders on the server, you can mount them with this into the user's launched North tool e.g. Jupyter notebook.
 *         The username is on the left hand side and the external folder path on disk on the right hand side. For example:
 *             north_home_user_folder_map:
 *                      'nomad username': '/path/on/disk/to/work/folder/specific/for/user'
 *
 */
export type NorthHomeUserFolderMap = {
  [k: string]: string;
};
/**
 * Local temporary directory on the host system (outside of NOMAD volumes).
 */
export type LocalTmp = string;
/**
 * Number of characters from upload/entry IDs used as directory prefixes in storage.
 */
export type PrefixSize = number;
/**
 *
 *         This allows to add an additional segment to the names of archive files and
 *         thereby allows different NOMAD installations to work with the same storage
 *         directories and raw files, but with separate archives.
 *
 *         If this is a list, the first string is used. If the file with the first
 *         string does not exist on read, the system will look for the file with the
 *         next string, etc.
 *
 */
export type ArchiveVersionSuffix = string | string[];
/**
 * Base working directory used to resolve relative filesystem paths.
 */
export type WorkingDirectory = string;
/**
 * Optional external working directory overriding working_directory for derived paths.
 */
export type ExternalWorkingDirectory = string;
/**
 * Username for authenticating with the Elasticsearch server.
 */
export type Username = string;
/**
 * Password for authenticating with the Elasticsearch server.
 */
export type Password = string;
/**
 * Hostname or IP address of the Elasticsearch server.
 */
export type Host = string;
/**
 * Port on which the Elasticsearch server is listening.
 */
export type Port = number;
/**
 * Default request timeout (in seconds) for Elasticsearch operations.
 */
export type Timeout = number;
/**
 * Timeout (in seconds) for bulk Elasticsearch operations.
 */
export type BulkTimeout = number;
/**
 * Number of documents per bulk indexing/request batch.
 */
export type BulkSize = number;
/**
 * Number of retry attempts for rejected Elasticsearch bulk requests.
 */
export type BulkRetryAttempts = number;
/**
 * Initial backoff in seconds for Elasticsearch bulk retries.
 */
export type BulkRetryInitialBackoff = number;
/**
 * Maximum backoff in seconds for Elasticsearch bulk retries.
 */
export type BulkRetryMaxBackoff = number;
/**
 * Maximum random jitter in seconds added to Elasticsearch bulk retries.
 */
export type BulkRetryJitter = number;
/**
 * Maximum payload size sent to the Elasticsearch server in bytes. Note that Elasticsearch has an internal limit of 100MB that you can configure as well.
 */
export type MaxPayloadSize = number;
/**
 * Maximum number of entries per material used when aggregating entry data to materials.
 */
export type EntriesPerMaterialCap = number;
/**
 * Name of the Elasticsearch index storing entries.
 */
export type EntriesIndex = string;
/**
 * Name of the Elasticsearch index storing materials.
 */
export type MaterialsIndex = string;
/**
 * Hostname or IP address of the Temporal server.
 */
export type Host1 = string;
/**
 * Port on which the Temporal server is listening.
 */
export type Port1 = number;
/**
 * Temporal namespace used for NOMAD workflows.
 */
export type Namespace = string;
/**
 * If False, Temporal-based processing is disabled and alternative mechanisms may be used.
 */
export type Enabled1 = boolean;
/**
 * Graceful shutdown timeout (in seconds) for Temporal workers.
 */
export type GracefulShutdownTimeout = number;
/**
 *
 *             Controls how many entry batch processing workflows are processed at the
 *             same time. Only used for very large uploads where entries are split
 *             into temporary batches.
 *
 */
export type EntryWorkflowBatchConcurrency = number;
/**
 *
 *             Approximate number of entries to process concurrently inside one
 *             batch-processing workflow. Together with `entry_activity_batch_size`,
 *             this determines how many batch activities run at the same time.
 *
 */
export type EntryConcurrencyTarget = number;
/**
 *
 *             Number of entries grouped into a single process-entry activity invocation.
 *             Larger values reduce Temporal scheduling/event overhead for fast entries,
 *             but increase the amount of work retried together on transient failures.
 *
 */
export type EntryActivityBatchSize = number;
/**
 * The bind address for the Prometheus metrics server. If not set, the runtime will not be configured with Prometheus metrics.
 */
export type PrometheusBindAddress = string;
/**
 * The maximum interval in seconds that an internal processing activity (e.g. entry processing) can run without reporting progress (sending a heartbeat) before Temporal considers it failed.
 */
export type InternalProcessingHeartbeatTimeout = number;
/**
 * The timeout for activities in the delete upload workflow in seconds.
 */
export type DeleteUploadTimeout = number;
/**
 * The timeout for the process entry activity in seconds.
 */
export type ProcessEntryTimeout = number;
/**
 * The timeout for activities in the process upload workflow in seconds.
 */
export type ProcessUploadTimeout = number;
/**
 * The timeout for activities in the edit upload metadata workflow in seconds.
 */
export type EditUploadMetadataTimeout = number;
/**
 * The timeout for activities in the import bundle workflow in seconds.
 */
export type ImportBundleTimeout = number;
/**
 * The timeout for activities in the publish upload workflow in seconds.
 */
export type PublishUploadTimeout = number;
/**
 * The timeout for activities in the publish externally workflow in seconds.
 */
export type PublishExternallyTimeout = number;
/**
 * The timeout for activities in the process example upload workflow in seconds.
 */
export type ProcessExampleUploadTimeout = number;
/**
 * The timeout for the setup upload activity in seconds.
 */
export type SetupUploadTimeout = number;
/**
 * The timeout for the update files activity in seconds.
 */
export type UpdateFilesTimeout = number;
/**
 * The timeout for the match all activity in seconds.
 */
export type MatchAllTimeout = number;
/**
 * The timeout for the next level entries activity in seconds.
 */
export type NextLevelEntriesTimeout = number;
/**
 * The timeout for the cleanup activity in seconds.
 */
export type CleanupTimeout = number;
/**
 * The timeout for the process upload success activity in seconds.
 */
export type ProcessUploadSuccessTimeout = number;
/**
 * The timeout for the remove workflow id activity in seconds.
 */
export type RemoveWorkflowIdTimeout = number;
/**
 * The timeout for the cleanup workflow tmp dir activity in seconds.
 */
export type CleanupWorkflowTmpDirTimeout = number;
/**
 *
 *             Number of worker processes in the pool. These workers are responsible for
 *             core NOMAD activities such as entry and upload processing.
 *
 */
export type PoolSize = number;
/**
 *
 *             Maximum number of tasks a worker process will execute before
 *             it is restarted to prevent potential memory leaks.
 *
 */
export type MaxTasksPerChild = number;
/**
 *
 *             Maximum number of concurrent activities that each worker process
 *             can handle. If not set, the worker will use resource-based tuning.
 *
 */
export type MaxConcurrentActivities = number;
/**
 *
 *             Target memory usage for the worker tuner. If max_concurrent_activities is not set,
 *             the worker will try to keep memory usage below this threshold.
 *             It is not recommended to increase this above 0.8 as it might limit performance.
 *
 */
export type TargetMemoryUsage = number;
/**
 *
 *             Target CPU usage for the worker tuner. If max_concurrent_activities is not set,
 *             the worker will try to keep CPU usage below this threshold.
 *             It is not recommended to increase this above 0.8 as it might limit performance.
 *
 */
export type TargetCpuUsage = number;
/**
 *
 *             If max_concurrent_activities is not set, this is the ramp throttle
 *             for the activity slot supplier in milliseconds.
 *             It is the minimum time the worker will wait between handing out new slots.
 *             This value matters because how many resources a task will use cannot be determined ahead of time,
 *             and thus the system should wait to see how much resources are used before issuing more slots.
 *
 */
export type ActivityRampThrottle = number;
/**
 *
 *             If max_concurrent_activities is not set, this is the maximum number of
 *             slots for the activity slot supplier.
 *
 */
export type MaxActivitySlots = number;
/**
 *
 *             If max_concurrent_activities is not set, this optionally overrides the
 *             minimum number of activity slots for resource-based tuning.
 *             If unset, NOMAD uses `pool_size` as the minimum.
 *
 */
export type MinActivitySlots = number;
/**
 * Internal base URL of the Keycloak server used by NOMAD.
 */
export type ServerUrl = string;
/**
 * Publicly reachable Keycloak server URL. Defaults to server_url if not explicitly set.
 */
export type PublicServerUrl = string;
/**
 * Keycloak realm name used for this NOMAD deployment.
 */
export type RealmName = string;
/**
 * Administrative Keycloak username used for service-level operations.
 */
export type Username1 = string;
/**
 * Administrative Keycloak password used for service-level operations.
 */
export type Password1 = string;
/**
 * Keycloak client ID used by the NOMAD backend/UI.
 */
export type ClientId = string;
/**
 * Optional Keycloak client secret used for confidential clients.
 */
export type ClientSecret = string;
/**
 * The name of the host that runs mongodb.
 */
export type Host2 = string;
/**
 * The port to connect with mongodb.
 */
export type Port2 = number;
/**
 * The used mongodb database name.
 */
export type DbName = string;
/**
 * Optional username for MongoDB authentication.
 */
export type Username2 = string;
/**
 * Optional password for MongoDB authentication.
 */
export type Password2 = string;
/**
 * If True, logs are forwarded to a Logstash instance.
 */
export type Enabled2 = boolean;
/**
 * Hostname or IP address of the Logstash server.
 */
export type Host3 = string;
/**
 * TCP port on which the Logstash server receives logs.
 */
export type TcpPort = string;
/**
 * Minimum log level for logs sent to Logstash.
 */
export type Level = number | string;
/**
 * If enabled this starts process that frequently generates logs with statistics.
 */
export type Enabled3 = boolean;
/**
 * The minimum size in bytes of stored logs before logs are transferred. 0 means transfer at every transfer interval.
 */
export type TransferThreshold = number;
/**
 * The maximum number of bytes of stored logs that are transferred. Excess is dropped.
 */
export type TransferCapacity = number;
/**
 * Time interval in seconds after which stored logs are potentially transferred.
 */
export type TransferInterval = number;
/**
 * The min log level for logs to be transferred.
 */
export type Level1 = number | string;
/**
 * The log file that is used to store logs for transfer.
 */
export type LogFile = string;
/**
 * The log file that is used to copy logs for transfer.
 */
export type TransferLogFile = string;
/**
 * Time in seconds to wait after log file was "rolled over" for transfer.
 */
export type FileRolloverWaitTime = number;
/**
 * Default timeout (in seconds) used in test utilities and helpers.
 */
export type DefaultTimeout = number;
/**
 * Will assume that all API calls with no authentication have authentication for the user with the given username.
 */
export type AssumeAuthForUsername = string;
/**
 * If True, NOMAD will attempt to send emails using the configured SMTP server.
 */
export type Enabled4 = boolean;
/**
 * If True, NOMAD will authenticate to the SMTP server using the given user and password.
 */
export type WithLogin = boolean;
/**
 * Hostname or IP address of the SMTP server.
 */
export type Host4 = string;
/**
 * Port of the SMTP server.
 */
export type Port3 = number;
/**
 * SMTP username used for authentication (if with_login is True).
 */
export type User = string;
/**
 * SMTP password used for authentication (if with_login is True).
 */
export type Password3 = string;
/**
 * Email address used in the From header of outgoing emails.
 */
export type FromAddress = string;
/**
 * Optional email address to CC on outgoing emails.
 */
export type CcAddress = string;
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include2 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude2 = string[];
/**
 * Contains the available options.
 */
export type Options2 = {
  [k: string]: unknown;
};
/**
 *
 *             The system size limit for running the dimensionality analysis. For very
 *             large systems the dimensionality analysis will get too expensive.
 *
 */
export type SystemClassificationWithClustersThreshold = number;
/**
 *
 *             The system size limit for running the system clustering. For very
 *             large systems the clustering will get too expensive.
 *
 */
export type ClusteringSizeLimit = number;
/**
 *
 *             Symmetry tolerance controls the precision used by spglib in order to
 *             find symmetries. The atoms are allowed to move this much from their
 *             symmetry positions in order for spglib to still detect symmetries.
 *             The unit is angstroms. The value of 0.1 is used e.g. by Materials
 *             Project according to
 *             https://pymatgen.org/pymatgen.symmetry.html#pymatgen.symmetry.analyzer.SpacegroupAnalyzer
 *
 */
export type SymmetryTolerance = number;
/**
 *
 *             The symmetry tolerance used in aflow prototype matching. Should only be
 *             changed before re-running the prototype detection.
 *
 */
export type PrototypeSymmetryTolerance = number;
/**
 *
 *             Maximum number of atoms in the single cell of a 2D material for it to be
 *             considered valid.
 *
 */
export type Max2DSingleCellSize = number;
/**
 *
 *             The distance tolerance between atoms for grouping them into the same
 *             cluster. Used in detecting system type.
 *
 */
export type ClusterThreshold = number;
/**
 *
 *             Defines the "bin size" for rounding cell angles for the material hash in degree.
 *
 */
export type AngleRounding = number;
/**
 *
 *             The threshold for a system to be considered "flat". Used e.g. when
 *             determining if a 2D structure is purely 2-dimensional to allow extra rigid
 *             transformations that are improper in 3D but proper in 2D.
 *
 */
export type FlatDimThreshold = number;
/**
 *
 *             The threshold for point equality in k-space. Unit: 1/m.
 *
 */
export type KSpacePrecision = number;
/**
 *
 *             The energy threshold for how much a band can be on top or below the fermi
 *             level in order to still detect a gap. Unit: Joule.
 *
 */
export type BandStructureEnergyTolerance = number;
export type SpringerDbPath = string;
/**
 * Optional username used by the Python NOMAD client for authentication.
 */
export type User1 = string;
/**
 * Optional password used by the Python NOMAD client for authentication.
 */
export type Password4 = string;
/**
 * Optional bearer access token used by the Python NOMAD client.
 */
export type AccessToken = string;
/**
 * Base URL of the NOMAD API used by the Python client.
 */
export type Url1 = string;
/**
 * Base URL of the DataCite REST API.
 */
export type MdsHost = string;
/**
 * If True, NOMAD will register DOIs via DataCite for published uploads/datasets.
 */
export type Enabled5 = boolean;
/**
 * DataCite DOI prefix assigned to this NOMAD deployment.
 */
export type Prefix = string;
/**
 * DataCite username.
 */
export type User2 = string;
/**
 * DataCite password.
 */
export type Password5 = string;
/**
 * Private token used for accessing the GitLab API (e.g. for CI integrations).
 */
export type PrivateToken = string;
/**
 * If True, material-level indices are created/updated during processing.
 */
export type IndexMaterials = boolean;
/**
 * If True, parser instances may be reused between entries to improve performance.
 */
export type ReuseParser = boolean;
/**
 * Base name (without extension) for per-upload metadata files.
 */
export type MetadataFileName = string;
/**
 * Allowed file extensions for per-upload metadata files.
 */
export type MetadataFileExtensions = string[];
/**
 * Maximum number of auxiliary files considered when matching parsers.
 */
export type AuxfileCutoff = number;
/**
 * Heuristic size parameter used when selecting parsers based on file size.
 */
export type ParserMatchingSize = number;
/**
 * Maximum allowed upload size in bytes.
 */
export type MaxUploadSize = number;
/**
 * If True, allow parsers that produce empty archives to be used.
 */
export type UseEmptyParsers = boolean;
/**
 *
 *         True will redirect lines to stdout (e.g. print output) that occur during
 *         processing (e.g. created by parsers or normalizers) as log entries.
 *
 */
export type RedirectStdouts = boolean;
/**
 * If True, RFC3161 timestamping is skipped for already published uploads.
 */
export type Rfc3161SkipPublished = boolean;
/**
 *
 *         True will exclude original VASP POTCAR file from upload.
 *
 */
export type ExcludePotcar = boolean;
/**
 * If True, published uploads are rematched with parsers during reprocessing.
 */
export type RematchPublished = boolean;
/**
 * If True, existing entries in the database are reprocessed.
 */
export type ReprocessExistingEntries = boolean;
/**
 * If True, the originally used parser is forced during reprocessing (if available).
 */
export type UseOriginalParser = boolean;
/**
 * If True, newly matched entries are added to the published set.
 */
export type AddMatchedEntriesToPublished = boolean;
/**
 * If True, previously published entries that no longer match are deleted.
 */
export type DeleteUnmatchedPublishedEntries = boolean;
/**
 * If True, individual entries are re-indexed during reprocessing.
 */
export type IndexIndividualEntries = boolean;
/**
 * The rfc3161ng timestamping host.
 */
export type Server = string;
/**
 * Path to the optional rfc3161ng timestamping server certificate.
 */
export type Cert = string;
/**
 * Hash algorithm used by the rfc3161ng timestamping server.
 */
export type HashAlgorithm = string;
/**
 * Optional username for authenticating to the RFC3161 timestamping server.
 */
export type Username3 = string;
/**
 * Optional password for authenticating to the RFC3161 timestamping server.
 */
export type Password6 = string;
/**
 * Default path used when exporting bundles using the CLI command.
 */
export type DefaultCliBundleExportPath = string;
/**
 * If the raw files should be included in the export
 */
export type IncludeRawFiles = boolean;
/**
 * If the parsed archive files should be included in the export
 */
export type IncludeArchiveFiles = boolean;
/**
 * If the datasets should be included in the export
 */
export type IncludeDatasets = boolean;
/**
 * Minimum  NOMAD version of bundles required for import.
 */
export type RequiredNomadVersion = string;
/**
 * Default path used when importing bundles using the CLI command.
 */
export type DefaultCliBundleImportPath = string;
/**
 * If oasis admins can "push" bundles to this NOMAD deployment.
 */
export type AllowBundlesFromOasis = boolean;
/**
 * If oasis admins can "push" bundles of unpublished uploads.
 */
export type AllowUnpublishedBundlesFromOasis = boolean;
/**
 * If the raw files should be included in the import
 */
export type IncludeRawFiles1 = boolean;
/**
 * If the parsed archive files should be included in the import
 */
export type IncludeArchiveFiles1 = boolean;
/**
 * If the datasets should be included in the import
 */
export type IncludeDatasets1 = boolean;
/**
 * If the bundle_info.json file should be kept (not necessary but may be nice to have.
 */
export type IncludeBundleInfo = boolean;
/**
 *
 *             If all timestamps (create time, publish time etc) should be imported from
 *             the bundle.
 *
 */
export type KeepOriginalTimestamps = boolean;
/**
 * If the from_oasis flag and oasis_deployment_url should be set.
 */
export type SetFromOasis = boolean;
/**
 * If False, it is just removed from the ES index on failure.
 */
export type DeleteUploadOnFail = boolean;
/**
 * Deletes the source bundle if the import fails.
 */
export type DeleteBundleOnFail = boolean;
/**
 * Deletes the source bundle if the import succeeds.
 */
export type DeleteBundleOnSuccess = boolean;
/**
 * When deleting the bundle, also include parent folder, if empty.
 */
export type DeleteBundleIncludeParentFolder = boolean;
/**
 * If the upload should be processed when the import is done (not recommended).
 */
export type TriggerProcessing = boolean;
/**
 * Deprecated, not used in the latest storage. In case of using blocked TOC, this is the size of each block.
 */
export type BlockSize = number;
/**
 * GPFS needs at least 256K to achieve decent performance.
 */
export type ReadBufferSize = number;
/**
 *
 *         The chunk size of every read of binary data.
 *         It is used to copy data from one file to another.
 *         A small value will result in more syscalls, a large value will result in higher peak memory usage.
 *
 */
export type CopyChunkSize = number;
/**
 * Deprecated, not used in the latest storage. Depths of table of contents in the archive.
 */
export type TocDepth = number;
/**
 *
 *         For any child of lists/dicts whose encoded size is smaller than this value, no TOC will be generated.
 */
export type SmallObjOptimizationThreshold = number;
/**
 *
 *         When enabled, this flag determines whether to read the whole dict/list at once
 *         when a certain mount of children has been visited.
 *         This reduces the number of syscalls although data may be repeatedly read.
 *         Otherwise, always read children one by one. This may slow down the loading as more syscalls are needed.
 *
 */
export type FastLoading = boolean;
/**
 *
 *         If the fraction of children that have been visited is less than this threshold, fast loading will be used.
 *
 */
export type FastLoadingThreshold = number;
/**
 *
 *         To identify numerical lists.
 *
 */
export type TrivialSize = number;
/**
 * If True, the MolID service is enabled and may be used to resolve chemical compound information from.
 */
export type Enabled6 = boolean;
export type MolIDSourceEnum = "cache" | "api";
/**
 * List of sources that are queried in the given order when resolving chemical compound information.
 */
export type Sources = MolIDSourceEnum[];
/**
 * If True, any API reads are persisted to a cache for faster future access.
 */
export type CacheWrite = boolean;
/**
 * Path to the MolID cache file. If not specified, defaults to a `molid_cache.db` file in the `fs.tmp` directory.
 */
export type CachePath = string;
/**
 * This is automatically set.
 */
export type AppBase = string;
/**
 * This is automatically set.
 */
export type NorthBase = string;
/**
 * Site name in the browser tab.
 */
export type Title1 = string;
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include3 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude3 = string[];
/**
 * Contains the available unit systems.
 */
export type Options3 = {
  [k: string]: UnitSystem;
};
/**
 * Short, descriptive label used for this unit system.
 */
export type Label1 = string;
/**
 *
 *         Contains a mapping from each dimension to a unit. If a unit is not
 *         specified for a dimension, the SI equivalent will be used by default.
 *         The following dimensions are available:
 *          - dimensionless
 *  - length
 *  - mass
 *  - time
 *  - current
 *  - temperature
 *  - luminosity
 *  - luminous_flux
 *  - substance
 *  - angle
 *  - information
 *  - force
 *  - energy
 *  - power
 *  - pressure
 *  - charge
 *  - solid_angle
 *  - resistance
 *  - conductance
 *  - inductance
 *  - magnetic_flux
 *  - magnetic_field
 *  - frequency
 *  - luminance
 *  - illuminance
 *  - electric_potential
 *  - electric_field_gradient
 *  - capacitance
 *  - activity
 *
 */
export type Units = {
  [k: string]: UnitSystemUnit;
};
/**
 *
 *         The unit definition. Can be a mathematical expression that combines
 *         several units, e.g. `(kg * m) / s^2`. You should only use units that are
 *         registered in the NOMAD unit registry (`nomad.units.ureg`).
 *
 */
export type Definition = string;
/**
 * Whether the unit is locked in the unit system it is defined in.
 */
export type Locked = boolean;
/**
 * Selected option.
 */
export type Selected = string;
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include4 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude4 = string[];
/**
 * Contains the available card options.
 */
export type Options4 = {
  [k: string]: Card;
};
/**
 * The error message to show if an error is encountered within the card.
 */
export type Error = string;
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include5 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude5 = string[];
/**
 * Contains the available app options.
 */
export type Options5 = {
  [k: string]: App;
};
/**
 * Name of the App.
 */
export type Label2 = string;
/**
 * Path used in the browser address bar.
 */
export type Path = string;
/**
 * Targeted resource.
 */
export type ResourceEnum = "entries" | "materials";
/**
 * Name displayed in the breadcrumb, by default the label will be used.
 */
export type Breadcrumb = string;
/**
 * Category used to organize Apps in the explore menu.
 */
export type Category = string;
/**
 * Short description of the App.
 */
export type Description2 = string;
/**
 * Longer description of the App that can also use markdown.
 */
export type Readme = string;
/**
 * Field used for sorting.
 */
export type OrderBy = string;
/**
 * Sorting order.
 */
export type Order = string;
/**
 * Number of results on each page.
 */
export type PageSize = number;
/**
 * List of columns for the results table.
 */
export type Columns = Column[];
/**
 *
 *         Path of the targeted quantity. Note that you can most of the features
 *         JMESPath syntax here to further specify a selection of values. This
 *         becomes especially useful when dealing with repeated sections or
 *         statistical values.
 *
 */
export type SearchQuantity = string;
/**
 */
export type Quantity = string;
/**
 * Is this column initially selected to be shown.
 */
export type Selected1 = boolean;
/**
 * Label shown in the header. Defaults to the quantity name.
 */
export type Title2 = string;
/**
 * Alias for title.
 */
export type Label3 = string;
/**
 * Alignment in the table.
 */
export type AlignEnum = "left" | "right" | "center";
/**
 *
 *         Unit to convert to when displaying. If not given will be displayed in
 *         using the default unit in the active unit system.
 *
 */
export type Unit = string;
/**
 * Number of decimals to show for numbers.
 */
export type Decimals = number;
/**
 * Display mode for numbers.
 */
export type ModeEnum1 = "standard" | "scientific" | "separators" | "date" | "time";
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include6 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude6 = string[];
/**
 */
export type Options6 = {
  [k: string]: RowActionNorth | RowActionURL;
};
/**
 * Description of the action shown to the user.
 */
export type Description3 = string;
/**
 * Set as `north` to get this action type.
 */
export type Type = "north";
/**
 *
 *         The icon to show for the action. You can browse the available icons at:
 *         https://fonts.google.com/icons?icon.set=Material+Icons. Note that you
 *         have to give the icon name in snake_case. In addition, the following
 *         extra icons are available:
 *
 *          - `github`: @material-ui/icons/GitHub
 *
 */
export type Icon1 = string;
/**
 * JMESPath pointing to a path in the archive that contains the filepath.
 */
export type Filepath = string;
/**
 * Name of the NORTH tool to open.
 */
export type ToolName = string;
/**
 * Description of the action shown to the user.
 */
export type Description4 = string;
/**
 * Set as `url` to get this action type.
 */
export type Type1 = "url";
/**
 *
 *         The icon to show for the action. You can browse the available icons at:
 *         https://fonts.google.com/icons?icon.set=Material+Icons. Note that you
 *         have to give the icon name in snake_case. In addition, the following
 *         extra icons are available:
 *
 *          - `github`: @material-ui/icons/GitHub
 *
 */
export type Icon2 = string;
/**
 * JMESPath pointing to a path in the archive that contains the URL.
 */
export type Path1 = string;
/**
 * Whether to enable row actions.
 */
export type Enabled7 = boolean;
/**
 * List of actions to show for each row.
 */
export type Items = (RowActionNorth | RowActionURL)[];
/**
 * Whether to show row details.
 */
export type Enabled8 = boolean;
/**
 * Whether to show the row selection.
 */
export type Enabled9 = boolean;
/**
 * Width of the item, 12 means maximum width. Note that the menu size can be changed.
 */
export type Width = number;
/**
 * Whether to show the header.
 */
export type ShowHeader = boolean;
/**
 * Custom item title.
 */
export type Title3 = string;
/**
 * Set as `nested_object` to get this menu item type.
 */
export type Type2 = "menu";
/**
 *
 *         Size of the menu. Either use presets as defined by MenuSizeEnum,
 *         or then provide valid CSS widths.
 *
 */
export type Size = MenuSizeEnum | string;
export type MenuSizeEnum = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";
/**
 * Indentation level for the menu.
 */
export type Indentation = number;
/**
 * List of items in the menu.
 */
export type Items1 = (
  | MenuItemTerms
  | MenuItemHistogram
  | MenuItemPeriodicTable
  | MenuItemNestedObject
  | MenuItemVisibility
  | MenuItemDefinitions
  | MenuItemOptimade
  | MenuItemCustomQuantities
  | Menu
)[];
/**
 */
export type Quantity1 = string;
/**
 * The targeted search quantity.
 */
export type SearchQuantity1 = string;
/**
 * Set as `terms` to get this type.
 */
export type Type3 = "terms";
/**
 * Statistics scaling.
 */
export type ScaleEnum = "linear" | "log" | "linear" | "1/2" | "1/4" | "1/8";
/**
 * Whether to show text input field.
 */
export type ShowInput = boolean;
/**
 */
export type Showinput = boolean;
export type QueryModeEnum = "and" | "or";
/**
 * Width of the item, 12 means maximum width. Note that the menu size can be changed.
 */
export type Width1 = number;
/**
 * Whether to show the header.
 */
export type ShowHeader1 = boolean;
/**
 * Custom item title.
 */
export type Title4 = string;
/**
 *
 *         Used to control the displayed options:
 *
 *          - If not specified, sensible default options are shown based on the
 *            definition. For enum fields all of the defined options are shown,
 *            whereas for generic string fields the top 5 options are shown.
 *
 *          - If a number is specified, that many options are dynamically fetched
 *            in order of occurrence. Set to 0 to completely disable options.
 *
 *          - If a dictionary of str + MenuItemOption pairs is given, only these
 *            options will be shown.
 *
 */
export type Options7 =
  | number
  | boolean
  | {
      [k: string]: MenuItemOption;
    };
/**
 * The label to show for this option.
 */
export type Label4 = string;
/**
 * Detailed description for this option.
 */
export type Description5 = string;
/**
 * The number of columns to use when displaying the options.
 */
export type NColumns = number;
/**
 *
 *         Whether to sort static options by their occurrence in the data. Options
 *         are static if they are read from the enum options of the field or if
 *         they are explicitly given as a dictionary in 'options'.
 *
 */
export type SortStatic = boolean;
/**
 * Whether to show statistics for the options.
 */
export type ShowStatistics = boolean;
/**
 * Set as `histogram` to get this widget type.
 */
export type Type4 = "histogram";
/**
 */
export type Quantity2 = string;
export type ScaleEnum1 = "linear" | "log" | "linear" | "1/2" | "1/4" | "1/8";
/**
 * Whether to show text input field.
 */
export type ShowInput1 = boolean;
/**
 */
export type Showinput1 = boolean;
/**
 * Configures the information source and display options for the x-axis.
 */
export type X = Axis | string;
/**
 * Custom title to show for the axis.
 */
export type Title5 = string;
/**
 * Custom unit used for displaying the values.
 */
export type Unit1 = string;
/**
 */
export type Quantity3 = string;
/**
 *
 *         Path of the targeted search quantity. Note that you can most of the features
 *         JMESPath syntax here to further specify a selection of values. This
 *         becomes especially useful when dealing with repeated sections or
 *         statistical values.
 *
 */
export type SearchQuantity2 = string;
/**
 * Configures the information source and display options for the y-axis.
 */
export type Y = AxisScale | string;
/**
 * Whether to automatically set the range according to the data limits.
 */
export type Autorange = boolean;
/**
 *
 *         Maximum number of histogram bins to request. Notice that the returned number of bins
 *         may be smaller if there are fewer data items available.
 *
 */
export type NBins = number;
/**
 */
export type Nbins = number;
/**
 * Width of the item, 12 means maximum width. Note that the menu size can be changed.
 */
export type Width2 = number;
/**
 * Whether to show the header.
 */
export type ShowHeader2 = boolean;
/**
 * Custom item title.
 */
export type Title6 = string;
/**
 * Whether to show the full histogram, or just a range slider.
 */
export type ShowStatistics1 = boolean;
/**
 * Set as `periodic_table` to get this widget type.
 */
export type Type5 = "periodic_table";
/**
 */
export type Quantity4 = string;
/**
 * The targeted search quantity.
 */
export type SearchQuantity3 = string;
/**
 * Width of the item, 12 means maximum width. Note that the menu size can be changed.
 */
export type Width3 = number;
/**
 * Whether to show the header.
 */
export type ShowHeader3 = boolean;
/**
 * Custom item title.
 */
export type Title7 = string;
/**
 * Whether to show statistics for the options.
 */
export type ShowStatistics2 = boolean;
/**
 * Width of the item, 12 means maximum width. Note that the menu size can be changed.
 */
export type Width4 = number;
/**
 * Whether to show the header.
 */
export type ShowHeader4 = boolean;
/**
 * Custom item title.
 */
export type Title8 = string;
/**
 * Set as `nested_object` to get this menu item type.
 */
export type Type6 = "nested_object";
/**
 * Path of the nested object. Typically a section name.
 */
export type Path2 = string;
/**
 * Items that are grouped by this nested object.
 */
export type Items2 = (
  | MenuItemTerms
  | MenuItemHistogram
  | MenuItemPeriodicTable
  | MenuItemVisibility
  | MenuItemDefinitions
  | MenuItemOptimade
  | MenuItemCustomQuantities
)[];
/**
 * Width of the item, 12 means maximum width. Note that the menu size can be changed.
 */
export type Width5 = number;
/**
 * Whether to show the header.
 */
export type ShowHeader5 = boolean;
/**
 * Custom item title.
 */
export type Title9 = string;
/**
 * Set as `visibility` to get this menu item type.
 */
export type Type7 = "visibility";
/**
 * Width of the item, 12 means maximum width. Note that the menu size can be changed.
 */
export type Width6 = number;
/**
 * Whether to show the header.
 */
export type ShowHeader6 = boolean;
/**
 * Custom item title.
 */
export type Title10 = string;
/**
 * Set as `definitions` to get this menu item type.
 */
export type Type8 = "definitions";
/**
 * Width of the item, 12 means maximum width. Note that the menu size can be changed.
 */
export type Width7 = number;
/**
 * Whether to show the header.
 */
export type ShowHeader7 = boolean;
/**
 * Custom item title.
 */
export type Title11 = string;
/**
 * Set as `optimade` to get this menu item type.
 */
export type Type9 = "optimade";
/**
 * Width of the item, 12 means maximum width. Note that the menu size can be changed.
 */
export type Width8 = number;
/**
 * Whether to show the header.
 */
export type ShowHeader8 = boolean;
/**
 * Custom item title.
 */
export type Title12 = string;
/**
 * Set as `custom_quantities` to get this menu item type.
 */
export type Type10 = "custom_quantities";
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include7 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude7 = string[];
/**
 * Contains the available filter menu options.
 */
export type Options8 = {
  [k: string]: FilterMenu;
};
/**
 * Menu label to show in the UI.
 */
export type Label5 = string;
/**
 * Indentation level of the menu.
 */
export type Level2 = number;
export type FilterMenuSizeEnum = "s" | "m" | "l" | "xl";
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include8 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude8 = string[];
/**
 * Contains options for filter menu actions.
 */
export type Options9 = {
  [k: string]: FilterMenuActionCheckbox;
};
/**
 * Action type.
 */
export type FilterMenuActionEnum = "checkbox";
/**
 * Label to show.
 */
export type Label6 = string;
/**
 * Targeted quantity
 */
export type Quantity5 = string;
/**
 *
 *         List of included options. Supports glob/wildcard syntax.
 *
 */
export type Include9 = string[];
/**
 *
 *         List of excluded options. Supports glob/wildcard syntax. Has higher precedence than include.
 *
 */
export type Exclude9 = string[];
/**
 *
 *         List of included options. Supports glob/wildcard syntax.
 *
 */
export type Include10 = string[];
/**
 *
 *         List of excluded options. Supports glob/wildcard syntax. Has higher precedence than include.
 *
 */
export type Exclude10 = string[];
/**
 */
export type Quantity6 = string;
/**
 * The targeted search quantity.
 */
export type SearchQuantity4 = string;
/**
 * Set as `terms` to get this widget type.
 */
export type Type11 = "terms";
/**
 * Statistics scaling.
 */
export type ScaleEnum2 = "linear" | "log" | "linear" | "1/2" | "1/4" | "1/8";
/**
 * Whether to show text input field.
 */
export type ShowInput2 = boolean;
/**
 */
export type Showinput2 = boolean;
/**
 * Custom widget title. If not specified, a widget-specific default title is used.
 */
export type Title13 = string;
/**
 *
 *         Optional description of the widget and the data it is showing. Can contain
 *         markdown notation. If populated, an icon is shown next to the title that can be
 *         clicked to show the description.
 *
 */
export type Description6 = string;
/**
 * Height in grid units
 */
export type H = number;
/**
 * Width in grid units.
 */
export type W = number;
/**
 * Horizontal start location in the grid.
 */
export type X1 = number;
/**
 * Vertical start location in the grid.
 */
export type Y1 = number;
/**
 * Minimum height in grid units.
 */
export type Minh = number;
/**
 * Minimum width in grid units.
 */
export type Minw = number;
/**
 * Set as `histogram` to get this widget type.
 */
export type Type12 = "histogram";
/**
 */
export type Quantity7 = string;
/**
 * Whether to show text input field.
 */
export type ShowInput3 = boolean;
/**
 */
export type Showinput3 = boolean;
/**
 * Configures the information source and display options for the x-axis.
 */
export type X2 = Axis | string;
/**
 * Configures the information source and display options for the y-axis.
 */
export type Y2 = AxisScale | string;
/**
 * Whether to automatically set the range according to the data limits.
 */
export type Autorange1 = boolean;
/**
 *
 *         Maximum number of histogram bins to request. Notice that the returned number of bins
 *         may be smaller if there are fewer data items available.
 *
 */
export type NBins1 = number;
/**
 */
export type Nbins1 = number;
/**
 * Custom widget title. If not specified, a widget-specific default title is used.
 */
export type Title14 = string;
/**
 *
 *         Optional description of the widget and the data it is showing. Can contain
 *         markdown notation. If populated, an icon is shown next to the title that can be
 *         clicked to show the description.
 *
 */
export type Description7 = string;
/**
 * Custom widget title. If not specified, a widget-specific default title is used.
 */
export type Title15 = string;
/**
 *
 *         Optional description of the widget and the data it is showing. Can contain
 *         markdown notation. If populated, an icon is shown next to the title that can be
 *         clicked to show the description.
 *
 */
export type Description8 = string;
/**
 * Set as `scatter_plot` to get this widget type.
 */
export type Type13 = "scatter_plot";
/**
 * Configures the information source and display options for the x-axis.
 */
export type X3 = AxisLimitedScale | string;
/**
 * Custom title to show for the axis.
 */
export type Title16 = string;
/**
 * Custom unit used for displaying the values.
 */
export type Unit2 = string;
/**
 */
export type Quantity8 = string;
/**
 *
 *         Path of the targeted search quantity. Note that you can most of the features
 *         JMESPath syntax here to further specify a selection of values. This
 *         becomes especially useful when dealing with repeated sections or
 *         statistical values.
 *
 */
export type SearchQuantity5 = string;
export type ScaleEnumPlot = "linear" | "log";
/**
 * Configures the information source and display options for the y-axis.
 */
export type Y3 = AxisLimitedScale | string;
/**
 *
 *         Quantity used for coloring points. Note that this field is deprecated
 *         and `markers` should be used instead.
 *
 */
export type Color = string;
/**
 *
 *         Maximum number of entries to fetch. Notice that the actual number may be
 *         more or less, depending on how many entries exist and how many of the
 *         requested values each entry contains.
 *
 */
export type Size1 = number;
/**
 *
 *         Maximum number of samples to fetch. Notice that the actual number of data points
 *         may be more or less, depending on how many entries exist and how many of the
 *         requested values each entry contains.
 *
 */
export type SampleSize = number;
/**
 * Action to perform on mouse drag.
 */
export type DragMode = string;
/**
 * Whether to automatically set the range according to the data limits.
 */
export type Autorange2 = boolean;
/**
 * Custom widget title. If not specified, a widget-specific default title is used.
 */
export type Title17 = string;
/**
 *
 *         Optional description of the widget and the data it is showing. Can contain
 *         markdown notation. If populated, an icon is shown next to the title that can be
 *         clicked to show the description.
 *
 */
export type Description9 = string;
/**
 * Set as `scatterplot` to get this type.
 */
export type Type14 = "scatterplot";
/**
 * Configures the information source and display options for the x-axis.
 */
export type X4 = AxisLimitedScale | string;
/**
 * Configures the information source and display options for the y-axis.
 */
export type Y4 = AxisLimitedScale | string;
/**
 *
 *         Quantity used for coloring points. Note that this field is deprecated
 *         and `markers` should be used instead.
 *
 */
export type Color1 = string;
/**
 *
 *         Maximum number of entries to fetch. Notice that the actual number may be
 *         more or less, depending on how many entries exist and how many of the
 *         requested values each entry contains.
 *
 */
export type Size2 = number;
/**
 *
 *         Maximum number of samples to fetch. Notice that the actual number of data points
 *         may be more or less, depending on how many entries exist and how many of the
 *         requested values each entry contains.
 *
 */
export type SampleSize1 = number;
/**
 * Action to perform on mouse drag.
 */
export type DragMode1 = string;
/**
 * Whether to automatically set the range according to the data limits.
 */
export type Autorange3 = boolean;
/**
 * Set as `box_plot` to get this type.
 */
export type Type15 = "box_plot";
/**
 *
 *         Maximum number of samples to fetch. Notice that the actual number of data points
 *         may be more or less, depending on how many entries exist and how many of the
 *         requested values each entry contains.
 *
 */
export type SampleSize2 = number;
/**
 * Whether to show individual data points.
 */
export type ShowPoints = boolean;
/**
 *
 *         Optional quantity used to group data into separate boxes along the x-axis. The
 *         groups will be ordered by the number of points matching each group in a descending
 *         order.
 *
 */
export type GroupBy = string;
/**
 *
 *         Maximum number of groups to request when `group_by` is set. Note that the returned
 *         number of groups may be smaller because any group which does not contain the
 *         y-value still count in this limit, but are not returned to avoid visualization of
 *         empty groups.
 *
 */
export type GroupBySize = number;
/**
 *
 *         Optional quantity used to subgroup the groups into separate boxes along the
 *         x-axis. The subgroups will be ordered by the number of points matching each group
 *         in a descending order.
 *
 */
export type SubgroupBy = string;
/**
 *
 *         Maximum number of subgroups to request when `subgroup_by` is set. Note that the
 *         returned number of subgroups may be smaller because any subgroup which does not
 *         contain the y-value still count in this limit, but are not returned to avoid
 *         visualization of empty groups.
 *
 */
export type SubgroupBySize = string;
/**
 * Whether to automatically set the range according to the data limits.
 */
export type Autorange4 = boolean;
/**
 * Custom widget title. If not specified, a widget-specific default title is used.
 */
export type Title18 = string;
/**
 *
 *         Optional description of the widget and the data it is showing. Can contain
 *         markdown notation. If populated, an icon is shown next to the title that can be
 *         clicked to show the description.
 *
 */
export type Description10 = string;
/**
 * Set as `periodic_table` to get this widget type.
 */
export type Type16 = "periodic_table";
/**
 */
export type Quantity9 = string;
/**
 * The targeted search quantity.
 */
export type SearchQuantity6 = string;
/**
 * Custom widget title. If not specified, a widget-specific default title is used.
 */
export type Title19 = string;
/**
 *
 *         Optional description of the widget and the data it is showing. Can contain
 *         markdown notation. If populated, an icon is shown next to the title that can be
 *         clicked to show the description.
 *
 */
export type Description11 = string;
/**
 * Set as `periodictable` to get this widget type.
 */
export type Type17 = "periodictable";
/**
 */
export type Quantity10 = string;
/**
 * The targeted search quantity.
 */
export type SearchQuantity7 = string;
/**
 * Custom widget title. If not specified, a widget-specific default title is used.
 */
export type Title20 = string;
/**
 *
 *         Optional description of the widget and the data it is showing. Can contain
 *         markdown notation. If populated, an icon is shown next to the title that can be
 *         clicked to show the description.
 *
 */
export type Description12 = string;
/**
 * List of widgets contained in the dashboard.
 */
export type Widgets = (
  | WidgetTerms
  | WidgetHistogram
  | WidgetScatterPlot
  | WidgetScatterPlotDeprecated
  | WidgetBoxPlot
  | WidgetPeriodicTable
  | WidgetPeriodicTableDeprecated
)[];
/**
 *
 *         Fixed query object that is applied for this search context. This filter
 *         will always be active for this context and will not be displayed to the
 *         user by default.
 *
 */
export type FiltersLocked = {
  [k: string]: unknown;
};
/**
 *
 *         List of excluded options.
 *
 */
export type Exclude11 = string[];
/**
 *
 *         Whether the NORTH tools are available in the UI.
 *         The default value is read from the root-level NORTH configuration.
 *
 */
export type Enabled10 = boolean;
/**
 *
 *         Enables or disables dashboards. When disabled, dashboard plugin entry
 *         points are not served and the dashboards menu item is hidden in the UI.
 *
 */
export type Enabled11 = boolean;
/**
 *
 *         CSP ``frame-ancestors`` sources permitted to embed dashboard plugin
 *         entry points in an iframe. Use ``'self'`` to only allow the NOMAD
 *         GUI; add explicit origins (e.g. ``https://example.com``) to allow
 *         other hosts. Applied to responses from
 *         ``{api_base_path}/dashboards/``.
 *
 */
export type FrameAncestors = string[];
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include11 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude12 = string[];
/**
 *
 *         List of included options. If not explicitly defined, all of the options will
 *         be included by default.
 *
 */
export type Include12 = string[];
/**
 *
 *         List of excluded options. Has higher precedence than include.
 *
 */
export type Exclude13 = string[];
/**
 * Unique identifier corresponding to the entry point name. Automatically set to the plugin entry point name in pyproject.toml.
 */
export type Id = string;
/**
 * URL-safe identifier for the plugin entry point. If no custom name
 *         is provided, one is automatically generated from the entry point id. Any custom
 *         identifier is checked for URL-safety and for collisions with other entry points
 *         with the same type within the same NOMAD deployment.
 */
export type IdUrlSafe = string;
/**
 * Specifies the entry point type.
 */
export type EntryPointType = "schema_package";
/**
 * Name of the plugin entry point.
 */
export type Name2 = string;
/**
 * A human readable description of the plugin entry point.
 */
export type Description13 = string;
/**
 * The plugin package from which this entry points comes from.
 */
export type PluginPackage = string;
/**
 * Unique identifier corresponding to the entry point name. Automatically set to the plugin entry point name in pyproject.toml.
 */
export type Id1 = string;
/**
 * URL-safe identifier for the plugin entry point. If no custom name
 *         is provided, one is automatically generated from the entry point id. Any custom
 *         identifier is checked for URL-safety and for collisions with other entry points
 *         with the same type within the same NOMAD deployment.
 */
export type IdUrlSafe1 = string;
/**
 * Determines the entry point type.
 */
export type EntryPointType1 = "parser";
/**
 * Name of the plugin entry point.
 */
export type Name3 = string;
/**
 * A human readable description of the plugin entry point.
 */
export type Description14 = string;
/**
 * The plugin package from which this entry points comes from.
 */
export type PluginPackage1 = string;
/**
 *
 *         Integer that determines the execution order of this parser within an
 *         upload. Parser with lowest level will be executed first. Note that this
 *         only controls the order in which matched parsers are executed, but does
 *         not affect the order in which parsers are matched to files.
 *
 */
export type Level3 = number;
/**
 * List of alternative parser names.
 */
export type Aliases = string[];
/**
 *
 *         A regular expression that is applied the content of a potential mainfile.
 *         If this expression is given, the parser is only considered for a file, if the
 *         expression matches.
 *
 */
export type MainfileContentsRe = string;
/**
 *
 *         A regular expression that is applied the name of a potential mainfile.
 *         If this expression is given, the parser is only considered for a file, if the
 *         expression matches.
 *
 */
export type MainfileNameRe = string;
/**
 *
 *         A regular expression that is applied the mime type of a potential
 *         mainfile. If this expression is given, the parser is only considered
 *         for a file, if the expression matches.
 *
 */
export type MainfileMimeRe = string;
/**
 *
 *         Matches a binary file if the given bytes are included in the file.
 *
 */
export type MainfileBinaryHeader = string;
/**
 *
 *         Matches a binary file if the given binary regular expression bytes matches the
 *         file contents.
 *
 */
export type MainfileBinaryHeaderRe = string;
/**
 *
 *         If True, the parser only matches a file, if no other file in the same directory
 *         matches a parser.
 *
 */
export type MainfileAlternative = boolean;
/**
 *
 *         Used to check the contents of structured data files like JSON, HDF5 or
 *         csv/excel files. Parser will match the file if the dictionary provided matches
 *         the contents of the file. One can also use the following reserved keys for
 *         special queries:
 *
 *             - `__has_key: str`
 *
 *                 Plain string or regular expression of a key in the data to match
 *
 *             - `__has_all_keys: list[str]`
 *
 *                 List of keys that must be present in the data to match
 *
 *             - `__has_only_keys: list[str]`
 *
 *                 List of keys that must exclusively be present in the data
 *
 *             - `__has_comment: str` (only for csv/xlsx files)
 *
 *                 Comments that are ignored, must be at the top level of the dictionary
 *
 *         In case of a csv/excel file for example, one can set this attribute to
 *         `{'__has_all_keys': [<column names>]}` in order to check if certain columns
 *         exist in a given sheet. Also in order to check if a certain
 *         sheet name with specific column names exist, one may set this attribute to:
 *         `{'<sheet name>': {'__has_all_keys': [<column names>]}}`.
 *
 */
export type MainfileContentsDict = {
  [k: string]: unknown;
};
/**
 *
 *         Files compressed with the given formats (e.g. xz, gz) are uncompressed and
 *         matched like normal files.
 *
 */
export type SupportedCompressions = string[];
/**
 * Unique identifier corresponding to the entry point name. Automatically set to the plugin entry point name in pyproject.toml.
 */
export type Id2 = string;
/**
 * URL-safe identifier for the plugin entry point. If no custom name
 *         is provided, one is automatically generated from the entry point id. Any custom
 *         identifier is checked for URL-safety and for collisions with other entry points
 *         with the same type within the same NOMAD deployment.
 */
export type IdUrlSafe2 = string;
/**
 * Determines the entry point type.
 */
export type EntryPointType2 = "normalizer";
/**
 * Name of the plugin entry point.
 */
export type Name4 = string;
/**
 * A human readable description of the plugin entry point.
 */
export type Description15 = string;
/**
 * The plugin package from which this entry points comes from.
 */
export type PluginPackage2 = string;
/**
 *
 *         Integer that determines the execution order of this normalizer within
 *         the processing of an individual entry. Normalizers with the lowest level
 *         is run first.
 *
 */
export type Level4 = number;
/**
 * Unique identifier corresponding to the entry point name. Automatically set to the plugin entry point name in pyproject.toml.
 */
export type Id3 = string;
/**
 * URL-safe identifier for the plugin entry point. If no custom name
 *         is provided, one is automatically generated from the entry point id. Any custom
 *         identifier is checked for URL-safety and for collisions with other entry points
 *         with the same type within the same NOMAD deployment.
 */
export type IdUrlSafe3 = string;
/**
 * Determines the entry point type.
 */
export type EntryPointType3 = "app";
/**
 * Name of the plugin entry point.
 */
export type Name5 = string;
/**
 * A human readable description of the plugin entry point.
 */
export type Description16 = string;
/**
 * The plugin package from which this entry points comes from.
 */
export type PluginPackage3 = string;
/**
 * Unique identifier corresponding to the entry point name. Automatically set to the plugin entry point name in pyproject.toml.
 */
export type Id4 = string;
/**
 * URL-safe identifier for the plugin entry point. If no custom name
 *         is provided, one is automatically generated from the entry point id. Any custom
 *         identifier is checked for URL-safety and for collisions with other entry points
 *         with the same type within the same NOMAD deployment.
 */
export type IdUrlSafe4 = string;
/**
 * Determines the entry point type.
 */
export type EntryPointType4 = "example_upload";
/**
 * Name of the plugin entry point.
 */
export type Name6 = string;
/**
 * Longer description of the example upload.
 */
export type Description17 = string;
/**
 * The plugin package from which this entry points comes from.
 */
export type PluginPackage4 = string;
/**
 * Category for the example upload.
 */
export type Category1 = string;
/**
 * Title of the example upload.
 */
export type Title21 = string;
/**
 * List of data resources for this example upload.
 */
export type Resources = (UploadResource | string)[] | UploadResource | string;
/**
 *
 *         Path to a file/folder within the python package (filepaths should start
 *         from the package root directory) or to an online URL.
 *
 */
export type Path3 = string;
/**
 * File path within the upload where the file should be stored.
 */
export type Target = string;
/**
 */
export type Path4 = string;
/**
 */
export type Url2 = string;
/**
 * Whether this example upload should be read from the "examples" directory.
 */
export type FromExamplesDirectory = boolean;
/**
 * Unique identifier corresponding to the entry point name. Automatically set to the plugin entry point name in pyproject.toml.
 */
export type Id5 = string;
/**
 * URL-safe identifier for the plugin entry point. If no custom name
 *         is provided, one is automatically generated from the entry point id. Any custom
 *         identifier is checked for URL-safety and for collisions with other entry points
 *         with the same type within the same NOMAD deployment.
 */
export type IdUrlSafe5 = string;
/**
 * Specifies the entry point type.
 */
export type EntryPointType5 = "api";
/**
 * Name of the plugin entry point.
 */
export type Name7 = string;
/**
 * A human readable description of the plugin entry point.
 */
export type Description18 = string;
/**
 * The plugin package from which this entry points comes from.
 */
export type PluginPackage5 = string;
/**
 * The prefix for the API. The URL for the API will be the base URL of the NOMAD installation followed by this prefix. The prefix must not collide with any other API prefixes. There is no default, this field must be set.
 */
export type Prefix1 = string;
/**
 * Unique identifier corresponding to the entry point name. Automatically set to the plugin entry point name in pyproject.toml.
 */
export type Id6 = string;
/**
 * URL-safe identifier for the plugin entry point. If no custom name
 *         is provided, one is automatically generated from the entry point id. Any custom
 *         identifier is checked for URL-safety and for collisions with other entry points
 *         with the same type within the same NOMAD deployment.
 */
export type IdUrlSafe6 = string;
/**
 * Specifies the entry point type.
 */
export type EntryPointType6 = "dashboard";
/**
 * Name of the plugin entry point.
 */
export type Name8 = string;
/**
 * A human readable description of the plugin entry point.
 */
export type Description19 = string;
/**
 * The plugin package from which this entry points comes from.
 */
export type PluginPackage6 = string;
/**
 * Absolute URL to a dashboard served outside of NOMAD. When set, ``load()`` is not called and no mount is performed.
 */
export type ExternalUrl = string;
/**
 * Supported launch modes for the dashboard. "embedded" renders the dashboard inside an iframe in the NOMAD GUI; "tab" opens it in a new browser tab. The order matters: the first entry is the default action when the dashboard is clicked in the GUI.
 */
export type LaunchModes = ("embedded" | "tab")[];
/**
 * Optional absolute URL of an icon to show in the dashboards menu. The icon must be hosted by the dashboard plugin (or any other reachable origin).
 */
export type Icon3 = string;
/**
 * Unique identifier corresponding to the entry point name. Automatically set to the plugin entry point name in pyproject.toml.
 */
export type Id7 = string;
/**
 * URL-safe identifier for the plugin entry point. If no custom name
 *         is provided, one is automatically generated from the entry point id. Any custom
 *         identifier is checked for URL-safety and for collisions with other entry points
 *         with the same type within the same NOMAD deployment.
 */
export type IdUrlSafe7 = string;
/**
 * Determines the entry point type.
 */
export type EntryPointType7 = "action";
/**
 * Name of the plugin entry point.
 */
export type Name9 = string;
/**
 * A human readable description of the plugin entry point.
 */
export type Description20 = string;
/**
 * The plugin package from which this entry points comes from.
 */
export type PluginPackage7 = string;
/**
 * Determines the task queue for this action
 */
export type TaskQueue = string;
/**
 * Unique identifier corresponding to the entry point name. Automatically set to the plugin entry point name in pyproject.toml.
 */
export type Id8 = string;
/**
 * URL-safe identifier for the plugin entry point. If no custom name
 *         is provided, one is automatically generated from the entry point id. Any custom
 *         identifier is checked for URL-safety and for collisions with other entry points
 *         with the same type within the same NOMAD deployment.
 */
export type IdUrlSafe8 = string;
/**
 * Determines the entry point type.
 */
export type EntryPointType8 = "north_tool";
/**
 * Name of the plugin entry point.
 */
export type Name10 = string;
/**
 * A human readable description of the plugin entry point.
 */
export type Description21 = string;
/**
 * The plugin package from which this entry points comes from.
 */
export type PluginPackage8 = string;
/**
 * Name of the plugin Python package, read from pyproject.toml.
 */
export type Name11 = string;
/**
 * Package description, read from pyproject.toml.
 */
export type Description22 = string;
/**
 * Plugin package version, read from pyproject.toml.
 */
export type Version1 = string;
/**
 * Link to the plugin package homepage, read from pyproject.toml.
 */
export type Homepage1 = string;
/**
 * Link to the plugin package documentation page, read from pyproject.toml.
 */
export type Documentation1 = string;
/**
 * Link to the plugin package source code repository, read from pyproject.toml.
 */
export type Repository = string;
/**
 * List of entry point ids contained in this package, read form pyproject.toml
 */
export type EntryPoints1 = string[];
/**
 * The page size, e.g. the maximum number of items contained in one response.
 * A `page_size` of 0 will return no results.
 */
export type PageSize1 = number;
/**
 * The results are ordered by the values of this field. If omitted, default
 * ordering is applied.
 */
export type OrderBy1 = string;
/**
 * Order direction, either ascending (`asc`) or descending (`desc`)
 */
export type Direction = "asc" | "desc";

/**
 * Model for the NOMAD configuration.
 */
export interface Config {
  services?: Services;
  auth?: Auth;
  meta?: Meta;
  documentation?: Documentation;
  oasis?: Oasis;
  north?: NORTH;
  dashboards?: Dashboards;
  fs?: FS;
  elastic?: Elastic;
  temporal?: Temporal;
  keycloak?: Keycloak;
  mongo?: Mongo;
  logstash?: Logstash;
  logtransfer?: Logtransfer;
  tests?: Tests;
  mail?: Mail;
  normalize?: Normalize;
  client?: Client;
  datacite?: DataCite;
  gitlab?: GitLab;
  process?: Process;
  reprocess?: Reprocess;
  rfc3161_timestamp?: RFC3161Timestamp;
  bundle_export?: BundleExport;
  bundle_import?: BundleImport;
  archive?: Archive;
  molid?: MolID;
  ui?: UI;
  /**
   * Resolved plugin configuration, populated by load_plugins().
   */
  plugins?: Plugins;
  actions?: Actions;
  projects?: Uploads;
}
/**
 * Settings for core NOMAD services (API, worker, north).
 */
export interface Services {
  api_host?: ApiHost;
  api_port?: ApiPort;
  api_base_path?: ApiBasePath;
  api_secret?: ApiSecret;
  mode?: ModeEnum;
  api_timeout?: ApiTimeout;
  https?: Https;
  https_upload?: HttpsUpload;
  admin_user_id?: AdminUserId;
  encyclopedia_base?: EncyclopediaBase;
  optimade_enabled?: OptimadeEnabled;
  dcat_enabled?: DcatEnabled;
  h5grove_enabled?: H5GroveEnabled;
  console_log_level?: ConsoleLogLevel;
  actions_log_level?: ActionsLogLevel;
  upload_limit?: UploadLimit;
  force_raw_file_decoding?: ForceRawFileDecoding;
  max_entry_download?: MaxEntryDownload;
  max_entry_metadata_download?: MaxEntryMetadataDownload;
  unavailable_value?: UnavailableValue;
  app_token_max_expires_in?: AppTokenMaxExpiresIn;
  html_resource_http_max_age?: HtmlResourceHttpMaxAge;
  image_resource_http_max_age?: ImageResourceHttpMaxAge;
  upload_members_group_search_enabled?: UploadMembersGroupSearchEnabled;
  log_api_queries?: LogApiQueries;
}
/**
 * Authentication/authorization-related configurations.
 */
export interface Auth {
  require_authentication?: RequireAuthentication;
  reject_unauthorized_users?: RejectUnauthorizedUsers;
  authorized_users?: AuthorizedUsers;
  unauthenticated_user_scopes?: OptionsGlob;
  unauthorized_user_scopes?: OptionsGlob1;
  pat_pruning_time?: PatPruningTime;
  pat_max_lifetime?: PatMaxLifetime;
  pat_max_active_per_user?: PatMaxActivePerUser;
}
/**
 *
 *             Controls the API scopes granted to unauthenticated (=not logged in) users.
 *
 *             Semantics:
 *                 - `include` defines the baseline granted scopes. Defaults to all scopes if
 *                   not defined or null.
 *                 - `exclude` removes scopes from that baseline. Defaults to an empty set.
 *                 - Wildcards are supported (e.g. `"*:read"` for read-only, `"*:*"` for all).
 *
 *             For the complete list of scopes (resources/actions), refer to the
 *             `nomad.auth.scopes.Scope` Enum.
 *
 */
export interface OptionsGlob {
  include?: Include;
  exclude?: Exclude;
}
/**
 *
 *             Controls the API scopes granted to unauthorized users (=users who can log in
 *             through Keycloak, but that are not allowed to access this NOMAD deployment).
 *
 *             Semantics:
 *                 - `include` defines the baseline granted scopes. Defaults to all scopes if
 *                   not defined or null.
 *                 - `exclude` removes scopes from that baseline. Defaults to an empty set.
 *                 - Wildcards are supported (e.g. `"*:read"` for read-only, `"*:*"` for all).
 *
 *             For the complete list of scopes (resources/actions), refer to the
 *             `nomad.auth.scopes.Scope` Enum.
 *
 */
export interface OptionsGlob1 {
  include?: Include;
  exclude?: Exclude;
}
/**
 * Metadata and presentation details for this NOMAD deployment.
 */
export interface Meta {
  version?: Version;
  commit?: Commit;
  deployment?: Deployment;
  deployment_url?: DeploymentUrl;
  label?: Label;
  service?: Service;
  name?: Name;
  description?: Description;
  homepage?: Homepage;
  source_url?: SourceUrl;
  maintainer_email?: MaintainerEmail;
  beta?: Beta;
  footer_links?: FooterLinks;
}
/**
 *
 *         Additional data that describes how the deployment is labeled as a beta-version in the UI.
 *
 */
export interface Beta {
  [k: string]: unknown;
}
/**
 * A model for links to be displayed in the footer.
 */
export interface FooterLink {
  title: Title;
  url: Url;
}
/**
 * Settings for the documentation associated with this NOMAD deployment.
 */
export interface Documentation {
  url?: Url3;
}
/**
 * Configuration options specific to NOMAD Oasis deployments.
 */
export interface Oasis {
  is_oasis?: IsOasis;
  allowed_users?: AllowedUsers;
  uses_central_user_management?: UsesCentralUserManagement;
  central_nomad_deployment_url?: CentralNomadDeploymentUrl;
  terms_of_service_url?: TermsOfServiceUrl;
  require_authentication?: RequireAuthentication1;
}
/**
 * Configuration for NORTH tools and the NORTH hub.
 */
export interface NORTH {
  enabled?: Enabled;
  enable_new_hub_api?: boolean;
  hub_connect_ip?: HubConnectIp;
  hub_connect_url?: HubConnectUrl;
  hub_ip?: HubIp;
  docker_network?: DockerNetwork;
  hub_host?: HubHost;
  hub_port?: HubPort;
  jupyterhub_crypt_key?: JupyterhubCryptKey;
  nomad_host?: NomadHost;
  windows?: Windows;
  nomad_access_token_expiry_time?: NomadAccessTokenExpiryTime;
  tools?: NORTHTools;
  hub_service_api_token?: HubServiceApiToken;
}
/**
 *
 *             The available north tools. Primarily you should install NORTH tools via
 *             plugins from v1.4.1 onwards, but for backwards-compatibility you can also
 *             define them here. Note that any tools included through this configuration will
 *             be added and included in the `plugins.entry_points` configuration.
 *
 */
export interface NORTHTools {
  include?: Include1;
  exclude?: Exclude1;
  options?: Options;
}
/**
 * The available plugin.
 */
export interface Options {
  [k: string]: NORTHTool;
}
export interface NORTHTool {
  display_name?: DisplayName;
  short_description?: ShortDescription;
  description?: Description1;
  image?: Image;
  cmd?: Cmd;
  image_pull_policy?: ImagePullPolicy;
  privileged?: Privileged;
  seccomp_unconfined?: SeccompUnconfined;
  use_gpu?: UseGpu;
  default_url?: DefaultUrl;
  path_prefix?: PathPrefix;
  with_path?: WithPath;
  file_extensions?: FileExtensions;
  mount_path?: MountPath;
  icon?: Icon;
  maintainer?: Maintainer;
  external_mounts?: ExternalMounts;
}
export interface NORTHToolMaintainer {
  name: Name1;
  email: Email;
}
export interface NORTHExternalMount {
  host_path: HostPath;
  bind: Bind;
  mode?: ReadMode;
}
/**
 * Settings related to dashboard plugin entry points.
 */
export interface Dashboards {
  enabled?: Enabled11;
  frame_ancestors?: FrameAncestors;
}
/**
 * Filesystem paths and storage layout used by NOMAD.
 */
export interface FS {
  tmp?: Tmp;
  staging?: Staging;
  staging_external?: StagingExternal;
  public?: Public;
  public_external?: PublicExternal;
  north_home?: NorthHome;
  north_home_external?: NorthHomeExternal;
  north_home_user_folder_map?: NorthHomeUserFolderMap;
  local_tmp?: LocalTmp;
  prefix_size?: PrefixSize;
  archive_version_suffix?: ArchiveVersionSuffix;
  working_directory?: WorkingDirectory;
  external_working_directory?: ExternalWorkingDirectory;
}
/**
 * Elasticsearch connection details and index configuration.
 */
export interface Elastic {
  username?: Username;
  password?: Password;
  host?: Host;
  port?: Port;
  timeout?: Timeout;
  bulk_timeout?: BulkTimeout;
  bulk_size?: BulkSize;
  bulk_retry_attempts?: BulkRetryAttempts;
  bulk_retry_initial_backoff?: BulkRetryInitialBackoff;
  bulk_retry_max_backoff?: BulkRetryMaxBackoff;
  bulk_retry_jitter?: BulkRetryJitter;
  max_payload_size?: MaxPayloadSize;
  entries_per_material_cap?: EntriesPerMaterialCap;
  entries_index?: EntriesIndex;
  materials_index?: MaterialsIndex;
}
/**
 * Temporal.io workflow configuration used for processing.
 */
export interface Temporal {
  host?: Host1;
  port?: Port1;
  namespace?: Namespace;
  enabled?: Enabled1;
  graceful_shutdown_timeout?: GracefulShutdownTimeout;
  entry_workflow_batch_concurrency?: EntryWorkflowBatchConcurrency;
  entry_concurrency_target?: EntryConcurrencyTarget;
  entry_activity_batch_size?: EntryActivityBatchSize;
  prometheus_bind_address?: PrometheusBindAddress;
  processing_timeouts?: ProcessingTimeouts;
  internal_worker?: WorkerConfig;
  cpu_worker?: WorkerConfig1;
  gpu_worker?: WorkerConfig2;
}
/**
 * Timeout configuration for individual processing workflows and activities.
 */
export interface ProcessingTimeouts {
  internal_processing_heartbeat_timeout?: InternalProcessingHeartbeatTimeout;
  delete_upload_timeout?: DeleteUploadTimeout;
  process_entry_timeout?: ProcessEntryTimeout;
  process_upload_timeout?: ProcessUploadTimeout;
  edit_upload_metadata_timeout?: EditUploadMetadataTimeout;
  import_bundle_timeout?: ImportBundleTimeout;
  publish_upload_timeout?: PublishUploadTimeout;
  publish_externally_timeout?: PublishExternallyTimeout;
  process_example_upload_timeout?: ProcessExampleUploadTimeout;
  setup_upload_timeout?: SetupUploadTimeout;
  update_files_timeout?: UpdateFilesTimeout;
  match_all_timeout?: MatchAllTimeout;
  next_level_entries_timeout?: NextLevelEntriesTimeout;
  cleanup_timeout?: CleanupTimeout;
  process_upload_success_timeout?: ProcessUploadSuccessTimeout;
  remove_workflow_id_timeout?: RemoveWorkflowIdTimeout;
  cleanup_workflow_tmp_dir_timeout?: CleanupWorkflowTmpDirTimeout;
}
/**
 * Configuration for the internal action worker.
 */
export interface WorkerConfig {
  pool_size?: PoolSize;
  max_tasks_per_child?: MaxTasksPerChild;
  max_concurrent_activities?: MaxConcurrentActivities;
  target_memory_usage?: TargetMemoryUsage;
  target_cpu_usage?: TargetCpuUsage;
  activity_ramp_throttle?: ActivityRampThrottle;
  max_activity_slots?: MaxActivitySlots;
  min_activity_slots?: MinActivitySlots;
}
/**
 * Configuration for the CPU action worker.
 */
export interface WorkerConfig1 {
  pool_size?: PoolSize;
  max_tasks_per_child?: MaxTasksPerChild;
  max_concurrent_activities?: MaxConcurrentActivities;
  target_memory_usage?: TargetMemoryUsage;
  target_cpu_usage?: TargetCpuUsage;
  activity_ramp_throttle?: ActivityRampThrottle;
  max_activity_slots?: MaxActivitySlots;
  min_activity_slots?: MinActivitySlots;
}
/**
 * Configuration for the GPU action worker.
 */
export interface WorkerConfig2 {
  pool_size?: PoolSize;
  max_tasks_per_child?: MaxTasksPerChild;
  max_concurrent_activities?: MaxConcurrentActivities;
  target_memory_usage?: TargetMemoryUsage;
  target_cpu_usage?: TargetCpuUsage;
  activity_ramp_throttle?: ActivityRampThrottle;
  max_activity_slots?: MaxActivitySlots;
  min_activity_slots?: MinActivitySlots;
}
/**
 * Keycloak authentication and user management configuration.
 */
export interface Keycloak {
  server_url?: ServerUrl;
  public_server_url?: PublicServerUrl;
  realm_name?: RealmName;
  username?: Username1;
  password?: Password1;
  client_id?: ClientId;
  client_secret?: ClientSecret;
}
/**
 * MongoDB connection configuration for NOMAD.
 */
export interface Mongo {
  host?: Host2;
  port?: Port2;
  db_name?: DbName;
  username?: Username2;
  password?: Password2;
}
/**
 * Logstash logging and forwarding configuration.
 */
export interface Logstash {
  enabled?: Enabled2;
  host?: Host3;
  tcp_port?: TcpPort;
  level?: Level;
}
/**
 * Configuration for the logtransfer/statistics service.
 */
export interface Logtransfer {
  enabled?: Enabled3;
  transfer_threshold?: TransferThreshold;
  transfer_capacity?: TransferCapacity;
  transfer_interval?: TransferInterval;
  level?: Level1;
  log_file?: LogFile;
  transfer_log_file?: TransferLogFile;
  file_rollover_wait_time?: FileRolloverWaitTime;
}
/**
 * Settings that influence testing behaviour and assumptions.
 */
export interface Tests {
  default_timeout?: DefaultTimeout;
  assume_auth_for_username?: AssumeAuthForUsername;
}
/**
 * Outgoing mail (SMTP) configuration.
 */
export interface Mail {
  enabled?: Enabled4;
  with_login?: WithLogin;
  host?: Host4;
  port?: Port3;
  user?: User;
  password?: Password3;
  from_address?: FromAddress;
  cc_address?: CcAddress;
}
/**
 * Settings controlling normalizers and structural analysis.
 */
export interface Normalize {
  normalizers?: Options1;
  system_classification_with_clusters_threshold?: SystemClassificationWithClustersThreshold;
  clustering_size_limit?: ClusteringSizeLimit;
  symmetry_tolerance?: SymmetryTolerance;
  prototype_symmetry_tolerance?: PrototypeSymmetryTolerance;
  max_2d_single_cell_size?: Max2DSingleCellSize;
  cluster_threshold?: ClusterThreshold;
  angle_rounding?: AngleRounding;
  flat_dim_threshold?: FlatDimThreshold;
  k_space_precision?: KSpacePrecision;
  band_structure_energy_tolerance?: BandStructureEnergyTolerance;
  springer_db_path?: SpringerDbPath;
}
/**
 * Common configuration class used for enabling/disabling certain
 * elements and defining the configuration of each element.
 */
export interface Options1 {
  include?: Include2;
  exclude?: Exclude2;
  options?: Options2;
}
/**
 * Default configuration for the Python NOMAD client.
 */
export interface Client {
  user?: User1;
  password?: Password4;
  access_token?: AccessToken;
  url?: Url1;
}
/**
 * DataCite DOI registration and credentials configuration.
 */
export interface DataCite {
  mds_host?: MdsHost;
  enabled?: Enabled5;
  prefix?: Prefix;
  user?: User2;
  password?: Password5;
}
/**
 * GitLab integration and authentication settings.
 */
export interface GitLab {
  private_token?: PrivateToken;
}
/**
 * Primary configuration for upload and entry processing.
 */
export interface Process {
  index_materials?: IndexMaterials;
  reuse_parser?: ReuseParser;
  metadata_file_name?: MetadataFileName;
  metadata_file_extensions?: MetadataFileExtensions;
  auxfile_cutoff?: AuxfileCutoff;
  parser_matching_size?: ParserMatchingSize;
  max_upload_size?: MaxUploadSize;
  use_empty_parsers?: UseEmptyParsers;
  redirect_stdouts?: RedirectStdouts;
  rfc3161_skip_published?: Rfc3161SkipPublished;
  exclude_potcar?: ExcludePotcar;
}
/**
 * Configuration for reprocessing and rematching entries.
 */
export interface Reprocess {
  rematch_published?: RematchPublished;
  reprocess_existing_entries?: ReprocessExistingEntries;
  use_original_parser?: UseOriginalParser;
  add_matched_entries_to_published?: AddMatchedEntriesToPublished;
  delete_unmatched_published_entries?: DeleteUnmatchedPublishedEntries;
  index_individual_entries?: IndexIndividualEntries;
}
/**
 * Configuration of RFC3161 timestamping service used by NOMAD.
 */
export interface RFC3161Timestamp {
  server?: Server;
  cert?: Cert;
  hash_algorithm?: HashAlgorithm;
  username?: Username3;
  password?: Password6;
}
/**
 * Global defaults for bundle export behaviour.
 */
export interface BundleExport {
  default_cli_bundle_export_path?: DefaultCliBundleExportPath;
  default_settings?: BundleExportSettings;
  /**
   *
   *             Additional default settings, applied when exporting using the CLI. This allows
   *             to override some of the settings specified in the general default settings above.
   *
   */
  default_settings_cli?: BundleExportSettings1;
}
/**
 *
 *             General default settings.
 *
 */
export interface BundleExportSettings {
  include_raw_files?: IncludeRawFiles;
  include_archive_files?: IncludeArchiveFiles;
  include_datasets?: IncludeDatasets;
}
export interface BundleExportSettings1 {
  include_raw_files?: IncludeRawFiles;
  include_archive_files?: IncludeArchiveFiles;
  include_datasets?: IncludeDatasets;
}
/**
 * Global defaults for bundle import behaviour.
 */
export interface BundleImport {
  required_nomad_version?: RequiredNomadVersion;
  default_cli_bundle_import_path?: DefaultCliBundleImportPath;
  allow_bundles_from_oasis?: AllowBundlesFromOasis;
  allow_unpublished_bundles_from_oasis?: AllowUnpublishedBundlesFromOasis;
  default_settings?: BundleImportSettings;
  default_settings_cli?: BundleImportSettings1;
}
/**
 *
 *             General default settings.
 *
 */
export interface BundleImportSettings {
  include_raw_files?: IncludeRawFiles1;
  include_archive_files?: IncludeArchiveFiles1;
  include_datasets?: IncludeDatasets1;
  include_bundle_info?: IncludeBundleInfo;
  keep_original_timestamps?: KeepOriginalTimestamps;
  set_from_oasis?: SetFromOasis;
  delete_upload_on_fail?: DeleteUploadOnFail;
  delete_bundle_on_fail?: DeleteBundleOnFail;
  delete_bundle_on_success?: DeleteBundleOnSuccess;
  delete_bundle_include_parent_folder?: DeleteBundleIncludeParentFolder;
  trigger_processing?: TriggerProcessing;
  process_settings?: Reprocess1;
}
/**
 *
 *             When trigger_processing is set to True, these settings control the reprocessing
 *             behaviour (see the config for `reprocess` for more info). NOTE: reprocessing is
 *             no longer the recommended method to import bundles.
 *
 */
export interface Reprocess1 {
  rematch_published?: RematchPublished;
  reprocess_existing_entries?: ReprocessExistingEntries;
  use_original_parser?: UseOriginalParser;
  add_matched_entries_to_published?: AddMatchedEntriesToPublished;
  delete_unmatched_published_entries?: DeleteUnmatchedPublishedEntries;
  index_individual_entries?: IndexIndividualEntries;
}
/**
 *
 *             Additional default settings, applied when importing using the CLI. This allows
 *             to override some of the settings specified in the general default settings above.
 *
 */
export interface BundleImportSettings1 {
  include_raw_files?: IncludeRawFiles1;
  include_archive_files?: IncludeArchiveFiles1;
  include_datasets?: IncludeDatasets1;
  include_bundle_info?: IncludeBundleInfo;
  keep_original_timestamps?: KeepOriginalTimestamps;
  set_from_oasis?: SetFromOasis;
  delete_upload_on_fail?: DeleteUploadOnFail;
  delete_bundle_on_fail?: DeleteBundleOnFail;
  delete_bundle_on_success?: DeleteBundleOnSuccess;
  delete_bundle_include_parent_folder?: DeleteBundleIncludeParentFolder;
  trigger_processing?: TriggerProcessing;
  process_settings?: Reprocess1;
}
/**
 * Low-level archive storage and performance tuning options.
 */
export interface Archive {
  block_size?: BlockSize;
  read_buffer_size?: ReadBufferSize;
  copy_chunk_size?: CopyChunkSize;
  toc_depth?: TocDepth;
  small_obj_optimization_threshold?: SmallObjOptimizationThreshold;
  fast_loading?: FastLoading;
  fast_loading_threshold?: FastLoadingThreshold;
  trivial_size?: TrivialSize;
}
/**
 * Configuration for the chemical compound resolution with MolID.
 */
export interface MolID {
  enabled?: Enabled6;
  sources?: Sources;
  cache_write?: CacheWrite;
  cache_path?: CachePath;
}
/**
 * Configuration for the NOMAD web UI and its endpoints.
 */
export interface UI {
  app_base?: AppBase;
  north_base?: NorthBase;
  /**
   * Controls the site theme and identity.
   */
  theme?: Theme;
  /**
   * Controls the available unit systems.
   */
  unit_systems?: UnitSystems;
  /**
   * Controls the entry visualization.
   */
  entry?: Entry;
  /**
   * @deprecated
   */
  apps?: Apps;
  north?: NORTHUI;
  example_uploads?: ExampleUploads;
}
/**
 * Theme and identity settings.
 */
export interface Theme {
  title: Title1;
}
/**
 * Controls the available unit systems.
 */
export interface UnitSystems {
  include?: Include3;
  exclude?: Exclude3;
  options?: Options3;
  selected: Selected;
}
export interface UnitSystem {
  label: Label1;
  units?: Units;
}
export interface UnitSystemUnit {
  definition: Definition;
  locked?: Locked;
}
/**
 * Controls the entry visualization.
 */
export interface Entry {
  cards: Cards;
  server_layouts?: boolean;
}
/**
 * Controls the cards that are displayed on the entry overview page.
 */
export interface Cards {
  include?: Include4;
  exclude?: Exclude4;
  options?: Options4;
}
/**
 * Definition for a card shown in the entry overview page.
 */
export interface Card {
  error: Error;
}
/**
 * Contains App definitions and controls their availability.
 */
export interface Apps {
  include?: Include5;
  exclude?: Exclude5;
  options?: Options5;
}
/**
 * Defines the layout and functionality for an App.
 */
export interface App {
  label: Label2;
  path: Path;
  resource?: ResourceEnum;
  breadcrumb?: Breadcrumb;
  category: Category;
  description?: Description2;
  readme?: Readme;
  pagination?: Pagination;
  columns?: Columns;
  /**
   * Controls the display of entry rows in the results table.
   */
  rows?: Rows;
  /**
   * Filter menu displayed on the left side of the screen.
   */
  menu?: Menu;
  /**
   * @deprecated
   */
  filter_menus?: FilterMenus;
  /**
   * @deprecated
   */
  filters?: Filters;
  /**
   * Controls the quantities that are available for search in this app.
   */
  search_quantities?: SearchQuantities;
  /**
   * Default dashboard layout.
   */
  dashboard?: Dashboard;
  filters_locked?: FiltersLocked;
  /**
   * Controls which types of search syntax are available.
   */
  search_syntaxes?: SearchSyntaxes;
}
/**
 * Default result pagination.
 */
export interface Pagination {
  order_by?: OrderBy;
  order?: Order;
  page_size?: PageSize;
}
/**
 * Column show in the search results table. With `quantity` you may target a
 * specific part of the data to be shown. Note that the use of JMESPath is
 * supported here, and you can e.g. do the following:
 *
 *  - Show first value from a repeating subsection: `repeating_section[0].quantity`
 *  - Show slice of values from a repeating subsection: `repeating_section[1:2].quantity`
 *  - Show all values from a repeating subsection: `repeating_section[*].quantity`
 *  - Show minimum value from a repeating section: `min(repeating_section[*].quantity)`
 *  - Show instance that matches a criterion: `repeating_section[?label=='target'].quantity`
 */
export interface Column {
  search_quantity?: SearchQuantity;
  quantity?: Quantity;
  selected?: Selected1;
  title?: Title2;
  label?: Label3;
  align?: AlignEnum;
  unit?: Unit;
  /**
   * Controls the formatting of the values.
   */
  format?: Format;
}
/**
 * Value formatting options.
 */
export interface Format {
  decimals?: Decimals;
  mode?: ModeEnum1;
}
/**
 * Controls the visualization of rows in the search results.
 */
export interface Rows {
  actions?: RowActions;
  details?: RowDetails;
  selection?: RowSelection;
}
/**
 * Controls the visualization of row actions that are shown at the end of each row.
 */
export interface RowActions {
  include?: Include6;
  exclude?: Exclude6;
  options?: Options6;
  enabled?: Enabled7;
  items?: Items;
}
/**
 * Action that will open a NORTH tool given its name in the archive.
 */
export interface RowActionNorth {
  description?: Description3;
  type?: Type;
  icon?: Icon1;
  filepath: Filepath;
  tool_name: ToolName;
}
/**
 * Action that will open an external link read from the archive.
 */
export interface RowActionURL {
  description?: Description4;
  type?: Type1;
  icon?: Icon2;
  path: Path1;
}
/**
 * Controls the visualization of row details that are shown upon pressing the row and
 * contain basic details about the entry.
 */
export interface RowDetails {
  enabled?: Enabled8;
}
/**
 * Controls the selection of rows. If enabled, rows can be selected and additional
 * actions performed on them.
 */
export interface RowSelection {
  enabled?: Enabled9;
}
/**
 * Defines a menu that is shown on the left side of the search interface.
 * Menus have a controllable width, and contains items. Items in the menu are
 * displayed on a 12-based grid and you can control the width of each item by
 * using the `width` field. You can also nest menus within each other.
 */
export interface Menu {
  width?: Width;
  show_header?: ShowHeader;
  title?: Title3;
  type: Type2;
  size?: Size;
  indentation?: Indentation;
  items?: Items1;
}
/**
 * Menu item that shows a list of text values from e.g. `str` or `MEnum`
 * quantities.
 */
export interface MenuItemTerms {
  quantity?: Quantity1;
  search_quantity: SearchQuantity1;
  type: Type3;
  scale?: ScaleEnum;
  show_input?: ShowInput;
  showinput?: Showinput;
  /**
   * The query mode to use when multiple terms are selected.
   */
  query_mode?: QueryModeEnum;
  width?: Width1;
  show_header?: ShowHeader1;
  title?: Title4;
  options?: Options7;
  n_columns?: NColumns;
  sort_static?: SortStatic;
  show_statistics?: ShowStatistics;
}
/**
 * Represents an option shown for a filter.
 */
export interface MenuItemOption {
  label?: Label4;
  description?: Description5;
}
/**
 * Menu item that shows a histogram for numerical or timestamp quantities.
 */
export interface MenuItemHistogram {
  type: Type4;
  quantity?: Quantity2;
  /**
   * @deprecated
   */
  scale?: ScaleEnum1;
  show_input?: ShowInput1;
  showinput?: Showinput1;
  x: X;
  y: Y;
  autorange?: Autorange;
  n_bins?: NBins;
  nbins?: Nbins;
  width?: Width2;
  show_header?: ShowHeader2;
  title?: Title6;
  show_statistics?: ShowStatistics1;
}
/**
 * Configuration for a plot axis with limited scaling options.
 */
export interface Axis {
  title?: Title5;
  unit?: Unit1;
  quantity?: Quantity3;
  search_quantity: SearchQuantity2;
  /**
   * Defines the axis scaling. Defaults to linear scaling.
   */
  scale?: ScaleEnum1;
}
/**
 * Basic configuration for a plot axis.
 */
export interface AxisScale {
  /**
   * Defines the axis scaling. Defaults to linear scaling.
   */
  scale?: ScaleEnum1;
}
/**
 * Menu item that shows a periodic table built from values stored into a
 * text quantity.
 */
export interface MenuItemPeriodicTable {
  type: Type5;
  quantity?: Quantity4;
  search_quantity: SearchQuantity3;
  /**
   * Statistics scaling.
   */
  scale?: ScaleEnum1;
  width?: Width3;
  show_header?: ShowHeader3;
  title?: Title7;
  show_statistics?: ShowStatistics2;
}
/**
 * Menu item that can be used to wrap several subitems into a nested object.
 * By wrapping items with this class the query for them is performed as an
 * Elasticsearch nested query:
 * https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-nested-query.html.
 * Note that you cannot yet use nested queries for search quantities
 * originating from custom schemas.
 */
export interface MenuItemNestedObject {
  width?: Width4;
  show_header?: ShowHeader4;
  title?: Title8;
  type: Type6;
  path: Path2;
  items?: Items2;
}
/**
 * Menu item that shows a radio button that can be used to change the visiblity.
 */
export interface MenuItemVisibility {
  width?: Width5;
  show_header?: ShowHeader5;
  title?: Title9;
  type: Type7;
}
/**
 * Menu item that shows a tree for filtering data by the presence of definitions.
 */
export interface MenuItemDefinitions {
  width?: Width6;
  show_header?: ShowHeader6;
  title?: Title10;
  type: Type8;
}
/**
 * Menu item that shows a dialog for entering OPTIMADE queries.
 */
export interface MenuItemOptimade {
  width?: Width7;
  show_header?: ShowHeader7;
  title?: Title11;
  type: Type9;
}
/**
 * Menu item that shows a search dialog for filtering by custom quantities
 * coming from all different custom schemas, including YAML and Python schemas.
 * Will only show quantities that have been populated in the data.
 */
export interface MenuItemCustomQuantities {
  width?: Width8;
  show_header?: ShowHeader8;
  title?: Title12;
  type: Type10;
}
/**
 * Contains filter menu definitions and controls their availability.
 */
export interface FilterMenus {
  include?: Include7;
  exclude?: Exclude7;
  options?: Options8;
}
/**
 * Defines the layout and functionality for a filter menu.
 */
export interface FilterMenu {
  label?: Label5;
  level?: Level2;
  /**
   * Width of the menu.
   */
  size?: FilterMenuSizeEnum;
  actions?: FilterMenuActions;
}
/**
 * Contains filter menu action definitions and controls their availability.
 */
export interface FilterMenuActions {
  include?: Include8;
  exclude?: Exclude8;
  options?: Options9;
}
/**
 * Contains definition for checkbox action in the filter menu.
 */
export interface FilterMenuActionCheckbox {
  type: FilterMenuActionEnum;
  label: Label6;
  quantity: Quantity5;
}
/**
 * Alias for SearchQuantities.
 */
export interface Filters {
  include?: Include9;
  exclude?: Exclude9;
}
/**
 * Controls the quantities that are available in the search interface.
 * Search quantities correspond to pieces of information that can be queried in
 * the search interface of the app, but also targeted in the rest of the app
 * configuration. You can load quantities from custom schemas as search
 * quantities, but note that not all quantities will be loaded: only scalar
 * values are supported at the moment. The `include` and `exlude` attributes
 * can use glob syntax to target metainfo, e.g. `results.*` or
 * `*.#myschema.schema.MySchema`.
 */
export interface SearchQuantities {
  include?: Include10;
  exclude?: Exclude10;
}
/**
 * Dashboard configuration.
 */
export interface Dashboard {
  widgets: Widgets;
}
/**
 * Terms widget configuration.
 */
export interface WidgetTerms {
  quantity?: Quantity6;
  search_quantity: SearchQuantity4;
  type: Type11;
  scale?: ScaleEnum2;
  show_input?: ShowInput2;
  showinput?: Showinput2;
  /**
   * The query mode to use when multiple terms are selected.
   */
  query_mode?: QueryModeEnum;
  title?: Title13;
  description?: Description6;
  layout: Layout;
}
/**
 *
 *         Defines widget size and grid positioning for different breakpoints. The
 *         following breakpoints are supported: `sm`, `md`, `lg`, `xl` and `xxl`.
 *
 */
export interface Layout {
  [k: string]: Layout1;
}
/**
 * Defines widget size and grid positioning for different breakpoints.
 */
export interface Layout1 {
  h: H;
  w: W;
  x: X1;
  y: Y1;
  minH?: Minh;
  minW?: Minw;
}
/**
 * Histogram widget configuration.
 */
export interface WidgetHistogram {
  type: Type12;
  quantity?: Quantity7;
  /**
   * @deprecated
   */
  scale?: ScaleEnum1;
  show_input?: ShowInput3;
  showinput?: Showinput3;
  x: X2;
  y: Y2;
  autorange?: Autorange1;
  n_bins?: NBins1;
  nbins?: Nbins1;
  title?: Title14;
  description?: Description7;
  layout: Layout2;
}
/**
 *
 *         Defines widget size and grid positioning for different breakpoints. The
 *         following breakpoints are supported: `sm`, `md`, `lg`, `xl` and `xxl`.
 *
 */
export interface Layout2 {
  [k: string]: Layout1;
}
/**
 * Scatter plot widget configuration.
 */
export interface WidgetScatterPlot {
  title?: Title15;
  description?: Description8;
  type: Type13;
  layout: Layout3;
  x: X3;
  y: Y3;
  /**
   * Configures the information source and display options for the markers.
   */
  markers?: Markers;
  color?: Color;
  size?: Size1;
  sample_size?: SampleSize;
  drag_mode?: DragMode;
  autorange?: Autorange2;
}
/**
 *
 *         Defines widget size and grid positioning for different breakpoints. The
 *         following breakpoints are supported: `sm`, `md`, `lg`, `xl` and `xxl`.
 *
 */
export interface Layout3 {
  [k: string]: Layout1;
}
/**
 * Configuration for a plot axis with limited scaling options.
 */
export interface AxisLimitedScale {
  title?: Title16;
  unit?: Unit2;
  quantity?: Quantity8;
  search_quantity: SearchQuantity5;
  /**
   * Defines the axis scaling. Defaults to linear scaling.
   */
  scale?: ScaleEnumPlot;
}
/**
 * Configuration for plot markers.
 */
export interface Markers {
  /**
   * Configures the information source and display options for the marker colors.
   */
  color?: Axis;
}
/**
 * Deprecated copy of WidgetScatterPlot with a misspelled type.
 */
export interface WidgetScatterPlotDeprecated {
  title?: Title17;
  description?: Description9;
  type: Type14;
  layout: Layout4;
  x: X4;
  y: Y4;
  /**
   * Configures the information source and display options for the markers.
   */
  markers?: Markers;
  color?: Color1;
  size?: Size2;
  sample_size?: SampleSize1;
  drag_mode?: DragMode1;
  autorange?: Autorange3;
}
/**
 *
 *         Defines widget size and grid positioning for different breakpoints. The
 *         following breakpoints are supported: `sm`, `md`, `lg`, `xl` and `xxl`.
 *
 */
export interface Layout4 {
  [k: string]: Layout1;
}
/**
 * Box plot widget configuration.
 */
export interface WidgetBoxPlot {
  type: Type15;
  sample_size?: SampleSize2;
  show_points?: ShowPoints;
  y: Axis1;
  group_by?: GroupBy;
  group_by_size?: GroupBySize;
  subgroup_by?: SubgroupBy;
  subgroup_by_size?: SubgroupBySize;
  autorange?: Autorange4;
  /**
   * Configures the information source and display options for the markers.
   */
  markers?: Markers;
  title?: Title18;
  description?: Description10;
  layout: Layout5;
}
/**
 * Configuration for a plot axis with limited scaling options.
 */
export interface Axis1 {
  title?: Title5;
  unit?: Unit1;
  quantity?: Quantity3;
  search_quantity: SearchQuantity2;
  /**
   * Defines the axis scaling. Defaults to linear scaling.
   */
  scale?: ScaleEnum1;
}
/**
 *
 *         Defines widget size and grid positioning for different breakpoints. The
 *         following breakpoints are supported: `sm`, `md`, `lg`, `xl` and `xxl`.
 *
 */
export interface Layout5 {
  [k: string]: Layout1;
}
/**
 * Periodic table widget configuration.
 */
export interface WidgetPeriodicTable {
  type: Type16;
  quantity?: Quantity9;
  search_quantity: SearchQuantity6;
  /**
   * Statistics scaling.
   */
  scale?: ScaleEnum1;
  title?: Title19;
  description?: Description11;
  layout: Layout6;
}
/**
 *
 *         Defines widget size and grid positioning for different breakpoints. The
 *         following breakpoints are supported: `sm`, `md`, `lg`, `xl` and `xxl`.
 *
 */
export interface Layout6 {
  [k: string]: Layout1;
}
/**
 * Deprecated copy of WidgetPeriodicTable with a misspelled type.
 */
export interface WidgetPeriodicTableDeprecated {
  type: Type17;
  quantity?: Quantity10;
  search_quantity: SearchQuantity7;
  /**
   * Statistics scaling.
   */
  scale?: ScaleEnum1;
  title?: Title20;
  description?: Description12;
  layout: Layout7;
}
/**
 *
 *         Defines widget size and grid positioning for different breakpoints. The
 *         following breakpoints are supported: `sm`, `md`, `lg`, `xl` and `xxl`.
 *
 */
export interface Layout7 {
  [k: string]: Layout1;
}
/**
 * Controls the availability of different search syntaxes. These syntaxes
 * determine how raw user input in e.g. the search bar is parsed into queries
 * supported by the API.
 *
 * Currently you can only exclude items. By default, the following options are
 * included:
 *
 *  - `existence`: Used to query for the existence of a specific metainfo field in the data.
 *  - `equality`: Used to query for a specific value with exact match.
 *  - `range_bounded`: Queries values that are between two numerical limits, inclusive or exclusive.
 *  - `range_half_bounded`: Queries values that are above/below a numerical limit, inclusive or exclusive.
 *  - `free_text`: For inexact, free-text queries. Requires that a set of keywords has been filled in the entry.
 */
export interface SearchSyntaxes {
  exclude?: Exclude11;
}
/**
 * NORTH (NOMAD Remote Tools Hub) UI configuration.
 */
export interface NORTHUI {
  enabled?: Enabled10;
}
/**
 * Controls the available example uploads.
 */
export interface ExampleUploads {
  include?: Include11;
  exclude?: Exclude12;
}
export interface Plugins {
  entry_points: EntryPoints;
  plugin_packages: PluginPackages;
}
/**
 * Used to control plugin entry points.
 */
export interface EntryPoints {
  include?: Include12;
  exclude?: Exclude13;
  options?: Options10;
}
/**
 * The available plugin entry points.
 */
export interface Options10 {
  [k: string]:
    | SchemaPackageEntryPoint
    | ParserEntryPoint
    | NormalizerEntryPoint
    | AppEntryPoint
    | ExampleUploadEntryPoint
    | APIEntryPoint
    | DashboardEntryPoint
    | ActionEntryPoint
    | NORTHToolEntryPoint;
}
/**
 * Base model for schema package plugin entry points.
 */
export interface SchemaPackageEntryPoint {
  id?: Id;
  id_url_safe?: IdUrlSafe;
  entry_point_type?: EntryPointType;
  name?: Name2;
  description?: Description13;
  plugin_package?: PluginPackage;
}
/**
 * Base model for parser plugin entry points.
 */
export interface ParserEntryPoint {
  id?: Id1;
  id_url_safe?: IdUrlSafe1;
  entry_point_type?: EntryPointType1;
  name?: Name3;
  description?: Description14;
  plugin_package?: PluginPackage1;
  level?: Level3;
  aliases?: Aliases;
  mainfile_contents_re?: MainfileContentsRe;
  mainfile_name_re?: MainfileNameRe;
  mainfile_mime_re?: MainfileMimeRe;
  mainfile_binary_header?: MainfileBinaryHeader;
  mainfile_binary_header_re?: MainfileBinaryHeaderRe;
  mainfile_alternative?: MainfileAlternative;
  mainfile_contents_dict?: MainfileContentsDict;
  supported_compressions?: SupportedCompressions;
}
/**
 * Base model for normalizer plugin entry points.
 */
export interface NormalizerEntryPoint {
  id?: Id2;
  id_url_safe?: IdUrlSafe2;
  entry_point_type?: EntryPointType2;
  name?: Name4;
  description?: Description15;
  plugin_package?: PluginPackage2;
  level?: Level4;
}
/**
 * Base model for app plugin entry points.
 */
export interface AppEntryPoint {
  id?: Id3;
  id_url_safe?: IdUrlSafe3;
  entry_point_type?: EntryPointType3;
  name?: Name5;
  description?: Description16;
  plugin_package?: PluginPackage3;
  app: App1;
}
/**
 * The app configuration.
 */
export interface App1 {
  label: Label2;
  path: Path;
  resource?: ResourceEnum;
  breadcrumb?: Breadcrumb;
  category: Category;
  description?: Description2;
  readme?: Readme;
  pagination?: Pagination;
  columns?: Columns;
  /**
   * Controls the display of entry rows in the results table.
   */
  rows?: Rows;
  /**
   * Filter menu displayed on the left side of the screen.
   */
  menu?: Menu;
  /**
   * @deprecated
   */
  filter_menus?: FilterMenus;
  /**
   * @deprecated
   */
  filters?: Filters;
  /**
   * Controls the quantities that are available for search in this app.
   */
  search_quantities?: SearchQuantities;
  /**
   * Default dashboard layout.
   */
  dashboard?: Dashboard;
  filters_locked?: FiltersLocked;
  /**
   * Controls which types of search syntax are available.
   */
  search_syntaxes?: SearchSyntaxes;
}
/**
 * Base model for example upload plugin entry points.
 */
export interface ExampleUploadEntryPoint {
  id?: Id4;
  id_url_safe?: IdUrlSafe4;
  entry_point_type?: EntryPointType4;
  name?: Name6;
  description: Description17;
  plugin_package?: PluginPackage4;
  category: Category1;
  title: Title21;
  resources?: Resources;
  path?: Path4;
  url?: Url2;
  from_examples_directory?: FromExamplesDirectory;
}
/**
 * Represents a request to include a certain resource into an example
 * upload. Can point to a local folder/file, or alternatively to an online
 * resource that can be downloaded.
 */
export interface UploadResource {
  path: Path3;
  target?: Target;
}
/**
 * Base model for API plugin entry points.
 */
export interface APIEntryPoint {
  id?: Id5;
  id_url_safe?: IdUrlSafe5;
  entry_point_type?: EntryPointType5;
  name?: Name7;
  description?: Description18;
  plugin_package?: PluginPackage5;
  prefix?: Prefix1;
  documentation_absolute_url?: string
}
/**
 * Base model for dashboard plugin entry points.
 *
 * A dashboard entry point either (a) returns a FastAPI instance from ``load()``
 * that will be mounted under ``{app_base}/dashboards/{prefix}``, or (b)
 * declares an ``external_url`` pointing to a dashboard served by a separate
 * service.
 */
export interface DashboardEntryPoint {
  id?: Id6;
  id_url_safe?: IdUrlSafe6;
  entry_point_type?: EntryPointType6;
  name?: Name8;
  description?: Description19;
  plugin_package?: PluginPackage6;
  external_url?: ExternalUrl;
  launch_modes?: LaunchModes;
  icon?: Icon3;
}
/**
 * Base model for action plugin entry points.
 */
export interface ActionEntryPoint {
  id?: Id7;
  id_url_safe?: IdUrlSafe7;
  entry_point_type?: EntryPointType7;
  name?: Name9;
  description?: Description20;
  plugin_package?: PluginPackage7;
  task_queue?: TaskQueue;
}
/**
 * Base model for NORTH tool plugin entry points.
 */
export interface NORTHToolEntryPoint {
  id?: Id8;
  id_url_safe?: IdUrlSafe8;
  entry_point_type?: EntryPointType8;
  name?: Name10;
  description?: Description21;
  plugin_package?: PluginPackage8;
  north_tool: NORTHTool;
}
/**
 *
 *         Contains the installed installed plugin packages with the package name
 *         used as a key. This is autogenerated and should not be modified.
 *
 */
export interface PluginPackages {
  [k: string]: PluginPackage9;
}
export interface PluginPackage9 {
  name: Name11;
  description?: Description22;
  version?: Version1;
  homepage?: Homepage1;
  documentation?: Documentation1;
  repository?: Repository;
  entry_points: EntryPoints1;
}

export interface ActionAssets {
  max_file_size_bytes?: number;
  allowed_media_types?: string[];
  per_user_quota_bytes?: number;
}

export interface Actions {
  action_assets?: ActionAssets;
}
/**
 * Configuration for uploads/projects presentation.
 */
export interface Uploads {
  pagination?: Pagination1;
  entries?: Entries;
}
export interface Pagination1 {
  page_size?: PageSize1;
  order_by?: OrderBy1;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
}
export interface Entries {
  pagination?: Pagination2;
}
export interface Pagination2 {
  page_size?: PageSize1;
  order_by?: OrderBy1;
  /**
   * The ordering direction of the results based on `order_by`. Its either
   * ascending `asc` or descending `desc`. Default is `asc`.
   */
  order?: Direction;
}
