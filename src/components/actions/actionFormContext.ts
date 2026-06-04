import {ActionAssetUploadPurpose} from '../../api/mutations'
import {ActionAssetUploadQueue} from './widgets/useActionAssetUploadQueue'

export type ActionAssetUploadScope = {
  purpose: ActionAssetUploadPurpose
  actionId?: string
  actionInstanceId?: string
  signalFnName?: string
}

export type ActionAssetFormContext = {
  actionAssetUploadQueue?: ActionAssetUploadQueue
  actionAssetScope?: ActionAssetUploadScope
}
