// Cuts the main subject out of an image with Apple's Vision framework (macOS 14+).
// usage: swift scripts/cutout.swift <input> <output.png>
import CoreImage
import Foundation
import ImageIO
import UniformTypeIdentifiers
import Vision

let args = CommandLine.arguments
guard args.count == 3,
	let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: args[1]) as CFURL, nil),
	let image = CGImageSourceCreateImageAtIndex(src, 0, nil)
else { fatalError("usage: cutout <input> <output.png>") }

let handler = VNImageRequestHandler(cgImage: image)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let result = request.results?.first else { fatalError("no subject found") }

let masked = try result.generateMaskedImage(
	ofInstances: result.allInstances, from: handler, croppedToInstancesExtent: true)
let ci = CIImage(cvPixelBuffer: masked)
guard let out = CIContext().createCGImage(ci, from: ci.extent),
	let dest = CGImageDestinationCreateWithURL(
		URL(fileURLWithPath: args[2]) as CFURL, UTType.png.identifier as CFString, 1, nil)
else { fatalError("cannot write output") }
CGImageDestinationAddImage(dest, out, nil)
CGImageDestinationFinalize(dest)
