# Verify the repository's library-first workflow boundary without external gems.
require 'yaml'

def check(condition, message)
  abort("CI policy: #{message}") unless condition
end

files = Dir.glob('.github/workflows/*.yml').sort
check(!files.empty?, 'no workflows found')
workflows = files.to_h { |path| [path, YAML.load_file(path)] }
library_path = '.github/workflows/library-ci.yml'
library = workflows.fetch(library_path)
events = library.fetch(true) # Ruby's YAML 1.1 parser reads the key `on` as true.
check(events.keys.sort == %w[pull_request push workflow_dispatch].sort, 'unexpected library triggers')
check(library.fetch('concurrency').fetch('cancel-in-progress') == true, 'superseded CI must cancel')
check(library.fetch('jobs').keys.sort == %w[node-addon rust-library], 'unexpected automatic jobs')
library.fetch('jobs').each do |name, job|
  check(job.fetch('runs-on') == 'ubuntu-24.04', "#{name}: unexpected hosted runner")
  check(job.fetch('if').include?('!github.event.repository.private'), "#{name}: private repo guard missing")
  check(job.fetch('if').include?('head.repo.full_name != github.repository'), "#{name}: duplicate internal PR guard missing")
  check(job.fetch('timeout-minutes').to_i.between?(1, 20), "#{name}: timeout out of range")
  check(job.fetch('steps').none? { |step| step.fetch('uses', '').include?('actions/upload-artifact') || step.fetch('uses', '').include?('actions/cache') }, "#{name}: automatic artifact or cache upload")
end

workflows.each do |path, workflow|
  next if path == library_path
  triggers = workflow.fetch(true)
  check(triggers.is_a?(Hash) && (triggers.keys - %w[workflow_call workflow_dispatch]).empty?, "#{path}: nonmanual trigger")
  if triggers.key?('workflow_dispatch')
    inputs = triggers.fetch('workflow_dispatch').fetch('inputs')
    check(inputs.fetch('cost_reviewed').fetch('default') == false, "#{path}: cost review must default to false")
    workflow.fetch('jobs').each { |name, job| check(job.fetch('if', '').include?('inputs.cost_reviewed'), "#{path}/#{name}: cost gate missing") }
  end
  if triggers.key?('workflow_call')
    check(triggers.fetch('workflow_call').fetch('inputs').fetch('retain_diagnostics').fetch('default') == false, "#{path}: diagnostic opt-in missing")
  end
  workflow.fetch('jobs').each do |name, job|
    if job.fetch('uses', '').start_with?('./.github/workflows/')
      check(job.fetch('with', {}).fetch('retain_diagnostics', '') == '${{ inputs.retain_diagnostics }}', "#{path}/#{name}: diagnostic input not passed")
    end
    job.fetch('steps', []).each do |step|
      next unless step.fetch('uses', '').include?('actions/upload-artifact')
      condition = step.fetch('if', '')
      check(condition.include?('inputs.retain_diagnostics') || condition.include?('inputs.retain_full_debug'), "#{path}/#{name}: artifact upload is not opt-in")
      retention = step.fetch('with', {}).fetch('retention-days', 0).to_i
      check(retention.between?(1, 7), "#{path}/#{name}: artifact retention exceeds seven days")
    end
  end
end
native = workflows.fetch('.github/workflows/native-capabilities.yml')
inputs = native.fetch(true).fetch('workflow_dispatch').fetch('inputs')
%w[retain_diagnostics retain_full_debug].each { |i| check(inputs.fetch(i).fetch('default') == false, "#{i} must default false") }
check(inputs.fetch('qualification').fetch('default') == 'watch-policy-controls', 'manual qualification must default to the small policy check')
native.fetch('jobs').each do |name, job|
  job.fetch('steps', []).each do |step|
    next unless ['Retain source fixtures and tool symlink metadata', 'Retain owned images, candidates, traces and logs', 'Retain Linux fixture material'].include?(step['name'])
    check(step.fetch('if', '').include?('inputs.retain_full_debug'), "#{name}: full snapshot creation is not opt-in")
  end
end
puts 'Library-first CI policy checks passed'
